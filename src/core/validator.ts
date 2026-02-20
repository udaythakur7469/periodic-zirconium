import { FieldDefinition, SchemaDefinition, ValidationError, SchemaFieldMetadata } from "../types";
import { parseNumber, parseBoolean, parseString } from "./parsers";

/**
 * Validate and parse a single field
 */
export function validateField(
  fieldDef: FieldDefinition<any>,
  rawValue: string | undefined,
  fieldPath: string,
  currentEnv: string
): { value: any; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  // Check environment scoping
  if (fieldDef.onlyIn && !fieldDef.onlyIn.includes(currentEnv)) {
    // Field not applicable in this environment
    return { value: undefined, errors: [] };
  }

  if (fieldDef.skipIn && fieldDef.skipIn.includes(currentEnv)) {
    // Skip validation in this environment
    return { value: undefined, errors: [] };
  }

  // Handle missing value
  if (rawValue === undefined || rawValue === "") {
    if (fieldDef.required) {
      errors.push({ path: fieldPath, message: "is required" });
      return { value: undefined, errors };
    }

    if (fieldDef.defaultValue !== undefined) {
      return { value: fieldDef.defaultValue, errors: [] };
    }

    return { value: undefined, errors: [] };
  }

  // Parse value based on type
  let parsedValue: any;
  try {
    switch (fieldDef.type) {
      case "string":
        parsedValue = parseString(rawValue);
        break;
      case "number":
        parsedValue = parseNumber(rawValue);
        break;
      case "boolean":
        parsedValue = parseBoolean(rawValue);
        break;
      case "enum":
        parsedValue = parseString(rawValue);
        break;
      default:
        throw new Error(`Unknown field type: ${fieldDef.type}`);
    }
  } catch (error) {
    errors.push({
      path: fieldPath,
      message: error instanceof Error ? error.message : "invalid value",
    });
    return { value: undefined, errors };
  }

  // Run field validators
  for (const validator of fieldDef.validators) {
    const validationError = validator(parsedValue);
    if (validationError) {
      errors.push({ path: fieldPath, message: validationError });
    }
  }

  return { value: parsedValue, errors };
}

/**
 * Recursively validate schema and build config object
 */
export function validateSchema(
  schema: SchemaDefinition,
  env: Record<string, string | undefined>,
  currentEnv: string,
  pathPrefix = ""
): {
  config: Record<string, any>;
  errors: ValidationError[];
  usedKeys: Set<string>;
  metadata: SchemaFieldMetadata[];
} {
  const config: Record<string, any> = {};
  const errors: ValidationError[] = [];
  const usedKeys = new Set<string>();
  const metadata: SchemaFieldMetadata[] = [];

  for (const [key, value] of Object.entries(schema)) {
    const fieldPath = pathPrefix ? `${pathPrefix}.${key}` : key;

    // Check if it's a nested schema or a field definition
    const resolved = resolveField(value);
    if (resolved !== null) {
      const fieldDef = resolved;
      const envKey = fieldDef.envKey || key;
      const rawValue = env[envKey];

      // Track used environment variable
      if (rawValue !== undefined) {
        usedKeys.add(envKey);
      }

      // Validate field
      const result = validateField(fieldDef, rawValue, fieldPath, currentEnv);
      config[key] = result.value;
      errors.push(...result.errors);

      // Collect metadata
      metadata.push({
        path: fieldPath,
        type: fieldDef.type,
        required: fieldDef.required || false,
        secret: fieldDef.secret || false,
        envKey: envKey,
        defaultValue: fieldDef.defaultValue,
        onlyIn: fieldDef.onlyIn,
        skipIn: fieldDef.skipIn,
        enumValues: fieldDef.enumValues,
      });
    } else {
      // Nested schema
      const nestedResult = validateSchema(value as SchemaDefinition, env, currentEnv, fieldPath);
      config[key] = nestedResult.config;
      errors.push(...nestedResult.errors);
      nestedResult.usedKeys.forEach((k) => usedKeys.add(k));
      metadata.push(...nestedResult.metadata);
    }
  }

  return { config, errors, usedKeys, metadata };
}

/**
 * Check if value is a field definition
 */
function isBuilderLike(value: any): boolean {
  return value && typeof value === "object" && typeof value.build === "function";
}

function isFieldDefinition(value: any): boolean {
  return (
    value &&
    typeof value === "object" &&
    "type" in value &&
    "validators" in value &&
    Array.isArray(value.validators)
  );
}

function resolveField(value: any): FieldDefinition<any> | null {
  if (isFieldDefinition(value)) return value;
  if (isBuilderLike(value)) return value.build();
  return null;
}

/**
 * Collect all declared environment variable keys from schema
 */
export function collectEnvKeys(schema: SchemaDefinition, _prefix = ""): Set<string> {
  const keys = new Set<string>();

  for (const [key, value] of Object.entries(schema)) {
    const resolved = resolveField(value);
    if (resolved !== null) {
      const fieldDef = resolved;
      const envKey = fieldDef.envKey || key;
      keys.add(envKey);
    } else {
      // Nested schema
      const nestedKeys = collectEnvKeys(value as SchemaDefinition, key);
      nestedKeys.forEach((k) => keys.add(k));
    }
  }

  return keys;
}
