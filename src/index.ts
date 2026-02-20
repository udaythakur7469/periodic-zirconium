// Field Builders
export { string, StringFieldBuilder } from "./builders/string";
export { number, NumberFieldBuilder } from "./builders/number";
export { boolean, BooleanFieldBuilder } from "./builders/boolean";
export { enumType, EnumFieldBuilder } from "./builders/enum";

// Core Configuration Function
export { createConfig } from "./core/create-config";

// Introspection API
export {
  getSchemaMetadata,
  getFieldMetadata,
  getRequiredFields,
  getSecretFields,
  getFieldsForEnvironment,
} from "./introspection";

// JSON Schema Export
export { exportJsonSchema } from "./json-schema";
export type { JsonSchema } from "./json-schema";

// TypeScript Types
export type {
  FieldDefinition,
  SchemaDefinition,
  InferFieldType,
  InferConfigType,
  CreateConfigOptions,
  SchemaFieldMetadata,
  ValidationError,
} from "./types";
