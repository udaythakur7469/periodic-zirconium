  # ⚡ Quick Start Guide

  Get up and running with @periodic/zirconium in 5 minutes!

  ---

  ## 📦 Installation

  ```bash
  npm install @periodic/zirconium
  ```

  ```bash
  yarn add @periodic/zirconium
  ```

  ```bash
  pnpm add @periodic/zirconium
  ```

  ---

  ## 🚀 Basic Usage

  ### 1. Create Your Configuration Schema

  ```typescript
  // config/index.ts
  import { createConfig, string, number, boolean } from "@periodic/zirconium";

  export const config = createConfig({
    server: {
      port: number().int().min(1000).max(65535).default(3000),
      host: string().default("localhost"),
    },
    database: {
      url: string().from("DATABASE_URL").required(),
    },
    debug: boolean().default(false),
  });
  ```

  ### 2. Set Environment Variables

  ```bash
  # .env
  DATABASE_URL=postgres://localhost:5432/myapp
  PORT=4000
  DEBUG=true
  ```

  ### 3. Use in Your App

  ```typescript
  // index.ts
  import { config } from "./config";

  console.log(config.server.port);      // 4000 (number)
  console.log(config.database.url);     // "postgres://..." (string)
  console.log(config.debug);             // true (boolean)

  // All values are fully typed! ✨
  ```

  ---

  ## 🎯 Common Patterns

  ### Required Fields

  ```typescript
  const config = createConfig({
    apiKey: string().min(32).required(),
    dbPassword: string().required().secret(),
  });

  // App won't start if these are missing! ❌
  ```

  ### Environment-Specific Config

  ```typescript
  const config = createConfig({
    // Only required in production
    jwtSecret: string()
      .min(32)
      .required()
      .secret()
      .onlyIn("production"),
    
    // Skip in test environment
    analytics: string().skipIn("test"),
  });
  ```

  ### Enum Values

  ```typescript
  const config = createConfig({
    logLevel: enumType(["debug", "info", "warn", "error"]).default("info"),
    nodeEnv: enumType(["development", "production", "test"]).default("development"),
  });

  // Type is: "debug" | "info" | "warn" | "error"
  ```

  ### Validation Rules

  ```typescript
  const config = createConfig({
    email: string()
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
      .required(),
    
    password: string()
      .min(8)
      .max(128)
      .regex(/[A-Z]/, "must contain uppercase")
      .required(),
    
    port: number()
      .int()
      .min(1)
      .max(65535)
      .required(),
  });
  ```

  ### Nested Configuration

  ```typescript
  const config = createConfig({
    server: {
      port: number().default(3000),
      timeout: number().default(30000),
    },
    database: {
      primary: {
        url: string().required(),
        poolSize: number().int().default(10),
      },
      replica: {
        url: string(),
        poolSize: number().int().default(5),
      },
    },
  });

  // Access: config.database.primary.poolSize
  ```

  ---

  ## 🔒 Secret Masking

  Automatically mask sensitive values:

  ```typescript
  const config = createConfig({
    apiKey: string().secret().required(),
    dbPassword: string().secret().required(),
    publicKey: string().required(),
  });

  console.log(JSON.stringify(config));
  // {
  //   "apiKey": "************",
  //   "dbPassword": "************",
  //   "publicKey": "pk_live_abc123"
  // }
  ```

  ---

  ## 📊 Configuration Summary

  Print a formatted summary at startup:

  ```typescript
  const config = createConfig(schema, {
    printSummary: true,
  });
  ```

  Output:
  ```
  ============================================================
  Configuration Loaded:
  ============================================================

  Server:
    port: 4000
    host: localhost

  Database:
    url: postgres://localhost:5432/myapp
    poolSize: 10

  Auth:
    jwtSecret: ************

  ============================================================
  ```

  ---

  ## 🚨 Error Handling

  Send errors to your logging service:

  ```typescript
  import * as Sentry from "@sentry/node";

  const config = createConfig(schema, {
    onError: (errors) => {
      Sentry.captureException(new Error("Config validation failed"), {
        extra: { errors }
      });
    }
  });

  // App still exits with process.exit(1) after logging
  ```

  ---

  ## 🔍 Strict Mode

  Detect undeclared environment variables:

  ```typescript
  const config = createConfig(schema, {
    strict: true,  // Fails if any extra env vars exist
  });
  ```

  ---

  ## 🎨 Production Setup

  ```typescript
  import { createConfig, string, number, boolean, enumType } from "@periodic/zirconium";
  import * as Sentry from "@sentry/node";

  export const config = createConfig({
    server: {
      port: number().int().min(1000).max(65535).default(4000),
      env: enumType(["development", "production", "test"]).required(),
    },
    database: {
      url: string().from("DATABASE_URL").required(),
      poolMax: number().int().min(1).max(100).default(10),
    },
    redis: {
      url: string().from("REDIS_URL").required().onlyIn("production"),
    },
    auth: {
      jwtSecret: string().min(32).required().secret().onlyIn("production"),
      sessionSecret: string().min(32).required().secret(),
    },
    external: {
      stripeKey: string().secret().onlyIn("production"),
      sendgridKey: string().secret().onlyIn("production"),
    },
  }, {
    strict: true,
    printSummary: process.env.NODE_ENV === "development",
    onError: (errors) => {
      if (process.env.NODE_ENV === "production") {
        Sentry.captureException(new Error("Configuration validation failed"), {
          extra: { errors }
        });
      }
    }
  });
  ```

  ---

  ## 📚 Next Steps

  - Read the full [README](README.md) for advanced features
  - Check [examples/usage.ts](examples/usage.ts) for more patterns
  - See [SETUP.md](SETUP.md) for development setup
  - Review [API documentation](README.md#-documentation) for all options

  ---

  **Happy configuring! 🎉**