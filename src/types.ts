/**
 * Base field definition that stores metadata without performing validation
 */
export interface FieldDefinition<T> {
  type: "string" | "number" | "boolean" | "enum";
  required?: boolean;
  defaultValue?: T;
  secret?: boolean;
  envKey?: string;
  onlyIn?: string[];
  skipIn?: string[];
  validators: Array<(value: T) => string | null>;
  enumValues?: readonly string[];
}

/**
 * Schema definition - nested object of field definitions
 */
export interface BuilderLike {
  build(): FieldDefinition<any>;
}

export type SchemaDefinition = {
  [key: string]: FieldDefinition<any> | BuilderLike | SchemaDefinition;
};

/**
 * Extract the TypeScript type from a field definition
 */
export type InferFieldType<T extends FieldDefinition<any>> =
  T extends FieldDefinition<infer U> ? (T["required"] extends true ? U : U | undefined) : never;

/**
 * Recursively infer the config type from a schema
 */
export type InferConfigType<T extends SchemaDefinition> = {
  [K in keyof T]: T[K] extends FieldDefinition<infer U>
    ? T[K]["required"] extends true
      ? U
      : U | undefined
    : T[K] extends SchemaDefinition
      ? InferConfigType<T[K]>
      : never;
};

/**
 * Options for createConfig
 */
export interface CreateConfigOptions {
  /**
   * If true, fails if any environment variables are present that aren't declared in schema
   */
  strict?: boolean;

  /**
   * If true, prints a formatted summary of the loaded configuration to console
   */
  printSummary?: boolean;

  /**
   * Custom NODE_ENV value (defaults to process.env.NODE_ENV)
   */
  env?: string;

  /**
   * Custom error exporter. Called with validation errors BEFORE process.exit(1).
   * Use this to send errors to your logging service (Sentry, Datadog, etc.)
   * The process will still exit after this callback runs.
   *
   * @example
   * createConfig(schema, {
   *   onError: (errors) => {
   *     logger.error('Config validation failed', { errors });
   *     Sentry.captureException(new Error('Invalid config'));
   *   }
   * })
   */
  onError?: (errors: ValidationError[]) => void | Promise<void>;
}

/**
 * Metadata about a single field in the schema
 */
export interface SchemaFieldMetadata {
  path: string;
  type: "string" | "number" | "boolean" | "enum";
  required: boolean;
  secret: boolean;
  envKey: string;
  defaultValue?: any;
  onlyIn?: string[];
  skipIn?: string[];
  enumValues?: readonly string[];
}

/**
 * Validation error
 */
export interface ValidationError {
  path: string;
  message: string;
}

/**
 * Internal symbol for storing metadata on config objects
 */
export const METADATA_SYMBOL = Symbol("zirconium:metadata");

/**
 * Config object with metadata attached
 */
export interface ConfigWithMetadata<_T = any> {
  [METADATA_SYMBOL]: {
    schema: SchemaDefinition;
    metadata: SchemaFieldMetadata[];
  };
}
