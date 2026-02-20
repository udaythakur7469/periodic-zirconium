import { FieldDefinition } from "../types";

/**
 * String field builder
 */
export class StringFieldBuilder {
  private definition: FieldDefinition<string>;

  constructor() {
    this.definition = {
      type: "string",
      validators: [],
    };
  }

  /**
   * Set minimum length
   */
  min(length: number): this {
    this.definition.validators.push((value) =>
      value.length < length ? `must be at least ${length} characters` : null
    );
    return this;
  }

  /**
   * Set maximum length
   */
  max(length: number): this {
    this.definition.validators.push((value) =>
      value.length > length ? `must be at most ${length} characters` : null
    );
    return this;
  }

  /**
   * Validate against regex pattern
   */
  regex(pattern: RegExp, message?: string): this {
    this.definition.validators.push((value) =>
      !pattern.test(value) ? message || `must match pattern ${pattern.toString()}` : null
    );
    return this;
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
  default(value: string): this {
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
  build(): FieldDefinition<string> {
    return this.definition;
  }
}

/**
 * Create a string field
 */
export function string(): StringFieldBuilder {
  return new StringFieldBuilder();
}
