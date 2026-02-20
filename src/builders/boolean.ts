import { FieldDefinition } from "../types";

/**
 * Boolean field builder
 */
export class BooleanFieldBuilder {
  private definition: FieldDefinition<boolean>;

  constructor() {
    this.definition = {
      type: "boolean",
      validators: [],
    };
  }

  /**
   * Mark field as required
   */
  required(): this {
    this.definition.required = true;
    return this;
  }

  /**
   * Set default value
   */
  default(value: boolean): this {
    this.definition.defaultValue = value;
    return this;
  }

  /**
   * Mark field as secret (will be masked in output)
   */
  secret(): this {
    this.definition.secret = true;
    return this;
  }

  /**
   * Map to specific environment variable name
   */
  from(envKey: string): this {
    this.definition.envKey = envKey;
    return this;
  }

  /**
   * Only validate in specific environments
   */
  onlyIn(...environments: string[]): this {
    this.definition.onlyIn = environments;
    return this;
  }

  /**
   * Skip validation in specific environments
   */
  skipIn(...environments: string[]): this {
    this.definition.skipIn = environments;
    return this;
  }

  /**
   * Build and return the field definition
   */
  build(): FieldDefinition<boolean> {
    return this.definition;
  }
}

/**
 * Create a boolean field
 */
export function boolean(): BooleanFieldBuilder {
  return new BooleanFieldBuilder();
}
