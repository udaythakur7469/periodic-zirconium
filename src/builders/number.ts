import { FieldDefinition } from "../types";

/**
 * Number field builder
 */
export class NumberFieldBuilder {
  private definition: FieldDefinition<number>;

  constructor() {
    this.definition = {
      type: "number",
      validators: [],
    };
  }

  /**
   * Require integer values
   */
  int(): this {
    this.definition.validators.push((value) =>
      !Number.isInteger(value) ? "must be an integer" : null
    );
    return this;
  }

  /**
   * Set minimum value
   */
  min(minValue: number): this {
    this.definition.validators.push((value) =>
      value < minValue ? `must be at least ${minValue}` : null
    );
    return this;
  }

  /**
   * Set maximum value
   */
  max(maxValue: number): this {
    this.definition.validators.push((value) =>
      value > maxValue ? `must be at most ${maxValue}` : null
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
  default(value: number): this {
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
  build(): FieldDefinition<number> {
    return this.definition;
  }
}

/**
 * Create a number field
 */
export function number(): NumberFieldBuilder {
  return new NumberFieldBuilder();
}
