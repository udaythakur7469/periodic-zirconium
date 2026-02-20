import { SchemaDefinition, CreateConfigOptions, InferConfigType, METADATA_SYMBOL } from "../types";
import { validateSchema, collectEnvKeys } from "../core/validator";
import { deepFreeze } from "../core/freeze";
import { attachSecretMasking } from "../core/masking";
import { printConfigSummary } from "../core/printer";

/**
 * Create and validate configuration from schema
 */
export function createConfig<T extends SchemaDefinition>(
  schema: T,
  options: CreateConfigOptions = {}
): InferConfigType<T> {
  const { strict = false, printSummary = false, env: customEnv, onError } = options;

  // Determine current environment
  const currentEnv = customEnv || process.env.NODE_ENV || "development";

  // Validate schema and build config
  const { config, errors, metadata } = validateSchema(schema, process.env, currentEnv);

  // Strict mode: check for undeclared environment variables
  if (strict) {
    const declaredKeys = collectEnvKeys(schema);
    const strictErrors: string[] = [];

    for (const key of Object.keys(process.env)) {
      if (!declaredKeys.has(key) && key !== "NODE_ENV") {
        strictErrors.push(`${key} is not declared in schema`);
      }
    }

    if (strictErrors.length > 0) {
      errors.push(
        ...strictErrors.map((message) => ({
          path: "",
          message,
        }))
      );
    }
  }

  // If there are validation errors, report and exit
  if (errors.length > 0) {
    // Call custom error exporter first (if provided)
    if (onError) {
      try {
        const result = onError(errors);
        // Handle async callbacks
        if (result instanceof Promise) {
          result.catch((err) => {
            console.error("Error in onError callback:", err);
          });
        }
      } catch (err) {
        console.error("Error in onError callback:", err);
      }
    }

    // Print errors to console
    console.error("\n" + "=".repeat(60));
    console.error("Invalid Environment Configuration:");
    console.error("=".repeat(60) + "\n");

    for (const error of errors) {
      if (error.path) {
        console.error(`• ${error.path} ${error.message}`);
      } else {
        console.error(`• ${error.message}`);
      }
    }

    console.error("\n" + "=".repeat(60) + "\n");
    process.exit(1);
  }

  // Attach metadata to config object
  Object.defineProperty(config, METADATA_SYMBOL, {
    value: {
      schema,
      metadata,
    },
    enumerable: false,
    writable: false,
    configurable: false,
  });

  // Attach secret masking
  attachSecretMasking(config, metadata);

  // Deep freeze config
  const frozenConfig = deepFreeze(config);

  // Print summary if requested
  if (printSummary) {
    printConfigSummary(frozenConfig, metadata);
  }

  return frozenConfig as InferConfigType<T>;
}
