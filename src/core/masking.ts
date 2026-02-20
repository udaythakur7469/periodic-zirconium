import { SchemaFieldMetadata } from "../types";

/**
 * Create a masked version of the config for safe display
 */
export function createMaskedConfig(config: any, metadata: SchemaFieldMetadata[]): any {
  const masked = JSON.parse(JSON.stringify(config));

  for (const field of metadata) {
    if (field.secret && field.path) {
      setNestedValue(masked, field.path, "************");
    }
  }

  return masked;
}

/**
 * Set a value in a nested object using dot notation path
 */
function setNestedValue(obj: any, path: string, value: any): void {
  const parts = path.split(".");
  let current = obj;

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!part) continue;

    if (!(part in current)) {
      current[part] = {};
    }
    current = current[part];
  }

  const lastPart = parts[parts.length - 1];
  if (lastPart && current && typeof current === "object") {
    current[lastPart] = value;
  }
}

/**
 * Attach custom toJSON method to config for secret masking
 */
export function attachSecretMasking(config: any, metadata: SchemaFieldMetadata[]): void {
  Object.defineProperty(config, "toJSON", {
    value: function () {
      const plain: any = {};
      for (const key of Object.keys(config)) {
        plain[key] = (config as any)[key];
      }
      return createMaskedConfig(plain, metadata);
    },
    enumerable: false,
    writable: false,
    configurable: false,
  });
}
