import { METADATA_SYMBOL, SchemaFieldMetadata, ConfigWithMetadata } from "../types";

/**
 * Get schema metadata from a config object
 *
 * @example
 * const metadata = getSchemaMetadata(config);
 * console.log(metadata); // Array of field metadata
 */
export function getSchemaMetadata<T>(config: T): SchemaFieldMetadata[] {
  const configWithMetadata = config as unknown as ConfigWithMetadata<T>;

  if (!configWithMetadata[METADATA_SYMBOL]) {
    throw new Error("Config object does not contain metadata. Was it created with createConfig()?");
  }

  return configWithMetadata[METADATA_SYMBOL].metadata;
}

/**
 * Get metadata for a specific field by path
 *
 * @example
 * const fieldMeta = getFieldMetadata(config, "auth.jwtSecret");
 */
export function getFieldMetadata<T>(config: T, path: string): SchemaFieldMetadata | undefined {
  const metadata = getSchemaMetadata(config);
  return metadata.find((field) => field.path === path);
}

/**
 * Get all required fields
 *
 * @example
 * const required = getRequiredFields(config);
 * console.log(required.map(f => f.path)); // ["apiKey", "database.url"]
 */
export function getRequiredFields<T>(config: T): SchemaFieldMetadata[] {
  const metadata = getSchemaMetadata(config);
  return metadata.filter((field) => field.required);
}

/**
 * Get all secret fields
 *
 * @example
 * const secrets = getSecretFields(config);
 * console.log(secrets.map(f => f.path)); // ["auth.jwtSecret", "apiKey"]
 */
export function getSecretFields<T>(config: T): SchemaFieldMetadata[] {
  const metadata = getSchemaMetadata(config);
  return metadata.filter((field) => field.secret);
}

/**
 * Get all fields for a specific environment
 *
 * @example
 * const prodFields = getFieldsForEnvironment(config, "production");
 */
export function getFieldsForEnvironment<T>(config: T, environment: string): SchemaFieldMetadata[] {
  const metadata = getSchemaMetadata(config);
  return metadata.filter((field) => {
    if (field.onlyIn && !field.onlyIn.includes(environment)) {
      return false;
    }
    if (field.skipIn && field.skipIn.includes(environment)) {
      return false;
    }
    return true;
  });
}
