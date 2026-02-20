import { createConfig, string, number, boolean, enumType } from "../src";

/**
 * Example 1: Basic Configuration
 */
export function basicExample() {
  const config = createConfig({
    port: number().int().min(1000).max(65535).default(3000),
    host: string().default("localhost"),
    debug: boolean().default(false),
  });

  console.log("Basic Config:", config);
}

/**
 * Example 2: Required Fields
 */
export function requiredFieldsExample() {
  const config = createConfig({
    apiKey: string().min(32).required(),
    databaseUrl: string().from("DATABASE_URL").required(),
  });

  console.log("Config with required fields:", config);
}

/**
 * Example 3: Environment Scoping
 */
export function environmentScopingExample() {
  const config = createConfig({
    jwtSecret: string().min(32).required().onlyIn("production"),
    debugMode: boolean().default(true).skipIn("production"),
    analyticsKey: string().onlyIn("production", "staging"),
  });

  console.log("Environment-scoped config:", config);
}

/**
 * Example 4: Secret Masking
 */
export function secretMaskingExample() {
  const config = createConfig(
    {
      apiKey: string().secret().required(),
      publicKey: string().required(),
      port: number().default(3000),
    },
    { printSummary: true },
  );

  console.log("Config with secrets (JSON):", JSON.stringify(config, null, 2));
}

/**
 * Example 5: Strict Mode
 */
export function strictModeExample() {
  const config = createConfig(
    {
      port: number().required(),
      host: string().required(),
    },
    { strict: true },
  );

  console.log("Strict mode config:", config);
}

/**
 * Example 6: Nested Configuration
 */
export function nestedConfigExample() {
  const config = createConfig({
    server: {
      port: number().int().min(1000).max(65535).default(3000),
      host: string().default("localhost"),
    },
    database: {
      url: string().from("DATABASE_URL").required(),
      poolSize: number().int().min(1).max(50).default(10),
      timeout: number().default(5000),
    },
    auth: {
      jwtSecret: string().min(32).secret().required().onlyIn("production"),
      tokenExpiry: number().default(3600),
    },
  });

  console.log("Nested config:", config);
}

/**
 * Example 7: Enum Types
 */
export function enumTypesExample() {
  const config = createConfig({
    environment: enumType(["development", "staging", "production"]).default(
      "development",
    ),
    logLevel: enumType(["debug", "info", "warn", "error"]).default("info"),
  });

  console.log("Enum config:", config);
}

/**
 * Example 8: Complex Validation
 */
export function complexValidationExample() {
  const config = createConfig({
    email: string()
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "must be a valid email")
      .required(),
    password: string()
      .min(8, "must be at least 8 characters")
      .regex(/[A-Z]/, "must contain uppercase letter")
      .regex(/[a-z]/, "must contain lowercase letter")
      .regex(/[0-9]/, "must contain number")
      .required(),
    port: number().int().min(1).max(65535).required(),
  });

  console.log("Complex validation config:", config);
}

/**
 * Example 9: Full Production Setup
 */
export function productionExample() {
  const config = createConfig(
    {
      server: {
        port: number().int().min(1000).max(65535).default(4000),
        host: string().default("0.0.0.0"),
        env: enumType(["development", "production", "test"]).default(
          "development",
        ),
      },
      database: {
        url: string().from("DATABASE_URL").required(),
        poolMin: number().int().min(0).default(2),
        poolMax: number().int().min(1).default(10),
        idleTimeout: number().default(30000),
      },
      redis: {
        url: string().from("REDIS_URL").required(),
        maxRetries: number().int().default(3),
      },
      auth: {
        jwtSecret: string().min(32).secret().required().onlyIn("production"),
        jwtExpiry: number().default(86400),
        refreshTokenExpiry: number().default(604800),
      },
      features: {
        enableRateLimit: boolean().default(true),
        enableCaching: boolean().default(true),
        enableMetrics: boolean().default(false).onlyIn("production"),
      },
      external: {
        stripeKey: string().secret().onlyIn("production"),
        sendgridKey: string().secret().onlyIn("production"),
      },
    },
    {
      strict: true,
      printSummary: true,
    },
  );

  return config;
}

/**
 * Example 10: Using Introspection API
 */
export function introspectionExample() {
  const config = createConfig({
    apiKey: string().secret().required(),
    port: number().required(),
    debug: boolean().default(false),
  });

  // Import introspection functions
  const {
    getSchemaMetadata,
    getRequiredFields,
    getSecretFields,
  } = require("../src/introspection");

  const metadata = getSchemaMetadata(config);
  const required = getRequiredFields(config);
  const secrets = getSecretFields(config);

  console.log("All fields:", metadata);
  console.log("Required fields:", required);
  console.log("Secret fields:", secrets);
}

/**
 * Example 11: JSON Schema Export
 */
export function jsonSchemaExportExample() {
  const config = createConfig({
    server: {
      port: number().int().min(1000).max(65535).required(),
      env: enumType(["development", "production"]).required(),
    },
  });

  const { exportJsonSchema } = require("../src/json-schema");
  const schema = exportJsonSchema(config);

  console.log("JSON Schema:", JSON.stringify(schema, null, 2));
}

// Run examples if this file is executed directly
if (require.main === module) {
  console.log("\n=== Example 1: Basic Configuration ===");
  basicExample();

  console.log("\n=== Example 6: Nested Configuration ===");
  nestedConfigExample();

  console.log("\n=== Example 7: Enum Types ===");
  enumTypesExample();
}
