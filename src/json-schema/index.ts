import { METADATA_SYMBOL, SchemaFieldMetadata, ConfigWithMetadata } from "../types";

/**
 * JSON Schema Draft 2020-12 output
 */
export interface JsonSchema {
  $schema?: string;
  type: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  enum?: string[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

/**
 * Export config schema as JSON Schema Draft 2020-12
 *
 * @example
 * const schema = exportJsonSchema(config);
 * console.log(JSON.stringify(schema, null, 2));
 */
export function exportJsonSchema<T>(config: T): JsonSchema {
  const configWithMetadata = config as unknown as ConfigWithMetadata<T>;

  if (!configWithMetadata[METADATA_SYMBOL]) {
    throw new Error("Config object does not contain metadata. Was it created with createConfig()?");
  }

  const metadata = configWithMetadata[METADATA_SYMBOL].metadata;

  function buildTree(fields: SchemaFieldMetadata[]): JsonSchema {
    const node: JsonSchema = { type: "object", properties: {}, required: [] };

    for (const field of fields) {
      const parts = field.path.split(".");
      let current = node;

      for (let i = 0; i < parts.length - 1; i++) {
        const key = parts[i]!;
        if (!current.properties![key]) {
          current.properties![key] = { type: "object", properties: {}, required: [] };
        }
        current = current.properties![key];
      }

      const leafKey = parts[parts.length - 1]!;
      const fieldSchema: JsonSchema = { type: mapTypeToJsonSchema(field.type) };
      if (field.type === "enum" && field.enumValues) {
        fieldSchema.enum = [...field.enumValues];
      }
      current.properties![leafKey] = fieldSchema;

      if (field.required) {
        current.required = current.required || [];
        if (!current.required.includes(leafKey)) {
          current.required.push(leafKey);
        }
      }
    }

    function cleanup(s: JsonSchema) {
      if (s.required && s.required.length === 0) delete s.required;
      if (s.properties) Object.values(s.properties).forEach(cleanup);
    }
    cleanup(node);

    return node;
  }

  const result = buildTree(metadata);
  result.$schema = "https://json-schema.org/draft/2020-12/schema";
  return result;
}

/**
 * Map Zirconium types to JSON Schema types
 */
function mapTypeToJsonSchema(type: string): string {
  switch (type) {
    case "string":
    case "enum":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    default:
      return "string";
  }
}
