import { createConfig, string, number, boolean, enumType } from "../src";
import { parseNumber, parseBoolean } from "../src/core/parsers";
import { getSchemaMetadata, getRequiredFields, getSecretFields } from "../src/introspection";
import { exportJsonSchema } from "../src/json-schema";

describe("Zirconium Configuration Engine", () => {
  // Store original env
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment before each test
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe("Boolean Parsing", () => {
    it("should parse 'true' as true", () => {
      expect(parseBoolean("true")).toBe(true);
    });

    it("should parse 'false' as false", () => {
      expect(parseBoolean("false")).toBe(false);
    });

    it("should parse '1' as true", () => {
      expect(parseBoolean("1")).toBe(true);
    });

    it("should parse '0' as false", () => {
      expect(parseBoolean("0")).toBe(false);
    });

    it("should handle case insensitivity", () => {
      expect(parseBoolean("TRUE")).toBe(true);
      expect(parseBoolean("FALSE")).toBe(false);
    });

    it("should throw on invalid boolean strings", () => {
      expect(() => parseBoolean("yes")).toThrow("must be a valid boolean");
      expect(() => parseBoolean("no")).toThrow("must be a valid boolean");
      expect(() => parseBoolean("")).toThrow("must be a valid boolean");
    });
  });

  describe("Number Parsing", () => {
    it("should parse valid integers", () => {
      expect(parseNumber("42")).toBe(42);
      expect(parseNumber("-42")).toBe(-42);
      expect(parseNumber("+42")).toBe(42);
    });

    it("should parse valid decimals", () => {
      expect(parseNumber("3.14")).toBe(3.14);
      expect(parseNumber("-3.14")).toBe(-3.14);
    });

    it("should fail on invalid number strings", () => {
      expect(() => parseNumber("abc")).toThrow("must be a valid number");
      expect(() => parseNumber("12.34.56")).toThrow("must be a valid number");
      expect(() => parseNumber("")).toThrow("must be a valid number");
      expect(() => parseNumber("1e10")).toThrow("must be a valid number");
    });

    it("should handle whitespace", () => {
      expect(parseNumber("  42  ")).toBe(42);
    });
  });

  describe("Required Fields", () => {
    it("should fail when required field is missing", () => {
      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          apiKey: string().required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should succeed when required field is present", () => {
      process.env.apiKey = "my-secret-key";

      const config = createConfig({
        apiKey: string().required(),
      });

      expect(config.apiKey).toBe("my-secret-key");
    });
  });

  describe("Default Values", () => {
    it("should use default when field is missing", () => {
      const config = createConfig({
        port: number().default(3000),
      });

      expect(config.port).toBe(3000);
    });

    it("should override default when field is present", () => {
      process.env.port = "4000";

      const config = createConfig({
        port: number().default(3000),
      });

      expect(config.port).toBe(4000);
    });

    it("should use default for optional fields", () => {
      const config = createConfig({
        enableCache: boolean().default(true),
      });

      expect(config.enableCache).toBe(true);
    });
  });

  describe("Field Validators", () => {
    it("should validate string min length", () => {
      process.env.password = "123";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          password: string().min(8).required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should validate string max length", () => {
      process.env.username = "a".repeat(100);

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          username: string().max(50).required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should validate string regex", () => {
      process.env.email = "invalid-email";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          email: string()
            .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
            .required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should validate number min", () => {
      process.env.port = "500";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          port: number().min(1000).required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should validate number max", () => {
      process.env.port = "70000";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          port: number().max(65535).required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should validate integer constraint", () => {
      process.env.count = "3.14";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          count: number().int().required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should validate enum values", () => {
      process.env.env = "staging";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          env: enumType(["development", "production", "test"]).required(),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });
  });

  describe("Environment Scoping", () => {
    it("should validate field only in specified environments", () => {
      process.env.NODE_ENV = "development";

      const config = createConfig({
        jwtSecret: string().onlyIn("production"),
      });

      expect(config.jwtSecret).toBeUndefined();
    });

    it("should require field in specified environment", () => {
      process.env.NODE_ENV = "production";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          jwtSecret: string().required().onlyIn("production"),
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should skip field in specified environments", () => {
      process.env.NODE_ENV = "test";
      process.env.analytics = "invalid";

      const config = createConfig({
        analytics: string().skipIn("test"),
      });

      expect(config.analytics).toBeUndefined();
    });
  });

  describe("Strict Mode", () => {
    it("should fail when undeclared env vars exist", () => {
      process.env.DECLARED_VAR = "value";
      process.env.UNDECLARED_VAR = "value";

      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig(
          {
            DECLARED_VAR: string().required(),
          },
          { strict: true }
        );
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });

    it("should succeed when all env vars are declared", () => {
      process.env = { DECLARED_VAR: "value", NODE_ENV: "test" };

      const config = createConfig(
        {
          DECLARED_VAR: string().required(),
        },
        { strict: true }
      );

      expect(config.DECLARED_VAR).toBe("value");
    });
  });

  describe("Environment Key Mapping", () => {
    it("should read from custom env key", () => {
      process.env.DATABASE_URL = "postgres://localhost";

      const config = createConfig({
        dbUrl: string().from("DATABASE_URL").required(),
      });

      expect(config.dbUrl).toBe("postgres://localhost");
    });
  });

  describe("Secret Masking", () => {
    it("should mask secret fields in toJSON", () => {
      process.env.apiKey = "super-secret";
      process.env.port = "3000";

      const config = createConfig({
        apiKey: string().secret().required(),
        port: number().required(),
      });

      const json = JSON.parse(JSON.stringify(config));
      expect(json.apiKey).toBe("************");
      expect(json.port).toBe(3000);
    });
  });

  describe("Deep Freeze", () => {
    it("should freeze top-level config", () => {
      process.env.port = "3000";

      const config = createConfig({
        port: number().required(),
      });

      expect(() => {
        (config as any).port = 4000;
      }).toThrow();
    });

    it("should freeze nested config", () => {
      process.env.port = "3000";

      const config = createConfig({
        server: {
          port: number().required(),
        },
      });

      expect(() => {
        (config.server as any).port = 4000;
      }).toThrow();
    });
  });

  describe("Schema Introspection", () => {
    it("should return schema metadata", () => {
      process.env.apiKey = "secret";
      process.env.port = "3000";

      const config = createConfig({
        apiKey: string().secret().required(),
        port: number().min(1000).max(65535).required(),
      });

      const metadata = getSchemaMetadata(config);

      expect(metadata).toHaveLength(2);
      expect(metadata[0]?.path).toBe("apiKey");
      expect(metadata[0]?.secret).toBe(true);
      expect(metadata[1]?.path).toBe("port");
    });

    it("should get required fields", () => {
      process.env.apiKey = "secret";
      process.env.debug = "true";

      const config = createConfig({
        apiKey: string().required(),
        debug: boolean().default(false),
      });

      const required = getRequiredFields(config);

      expect(required).toHaveLength(1);
      expect(required[0]?.path).toBe("apiKey");
    });

    it("should get secret fields", () => {
      process.env.apiKey = "secret";
      process.env.port = "3000";

      const config = createConfig({
        apiKey: string().secret().required(),
        port: number().required(),
      });

      const secrets = getSecretFields(config);

      expect(secrets).toHaveLength(1);
      expect(secrets[0]?.path).toBe("apiKey");
    });
  });

  describe("JSON Schema Export", () => {
    it("should export valid JSON Schema", () => {
      process.env.port = "3000";
      process.env.env = "development";

      const config = createConfig({
        server: {
          port: number().min(1000).max(65535).required(),
          env: enumType(["development", "production"]).required(),
        },
      });

      const schema = exportJsonSchema(config);

      expect(schema.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
      expect(schema.type).toBe("object");
      expect(schema.properties).toBeDefined();
      expect(schema.properties?.server).toBeDefined();
    });

    it("should include enum values in schema", () => {
      process.env.env = "development";

      const config = createConfig({
        env: enumType(["development", "production", "test"]).required(),
      });

      const schema = exportJsonSchema(config);

      expect(schema.properties?.env).toBeDefined();
      expect((schema.properties?.env as any).enum).toEqual([
        "development",
        "production",
        "test",
      ]);
    });
  });

  describe("Nested Configuration", () => {
    it("should handle nested schemas", () => {
      process.env.port = "3000";
      process.env.DATABASE_URL = "postgres://localhost";

      const config = createConfig({
        server: {
          port: number().required(),
        },
        database: {
          url: string().from("DATABASE_URL").required(),
        },
      });

      expect(config.server.port).toBe(3000);
      expect(config.database.url).toBe("postgres://localhost");
    });

    it("should validate nested required fields", () => {
      const mockExit = jest.spyOn(process, "exit").mockImplementation((code?: any) => {
        throw new Error(`process.exit(${code})`);
      });

      expect(() => {
        createConfig({
          database: {
            url: string().required(),
          },
        });
      }).toThrow("process.exit");

      mockExit.mockRestore();
    });
  });

  describe("Type Inference", () => {
    it("should infer correct types", () => {
      process.env.port = "3000";
      process.env.debug = "true";
      process.env.env = "development";
      process.env.apiKey = "secret";

      const config = createConfig({
        port: number().required(),
        debug: boolean().default(false),
        env: enumType(["development", "production"] as const).required(),
        apiKey: string().required(),
        optional: string(),
      });

      // TypeScript should infer these types correctly
      const port: number = config.port;
      const debug: boolean = config.debug;
      const env: "development" | "production" = config.env;
      const apiKey: string = config.apiKey;
      const optional: string | undefined = config.optional;

      expect(port).toBe(3000);
      expect(debug).toBe(true);
      expect(env).toBe("development");
      expect(apiKey).toBe("secret");
      expect(optional).toBeUndefined();
    });
  });
});