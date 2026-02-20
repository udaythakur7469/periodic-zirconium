import { FieldDefinition } from "../types";

/**
 * Enum field builder
 */
export class EnumFieldBuilder<T extends readonly string[]> {
  private definition: FieldDefinition<T[number]>;
  private values: T;

  constructor(values: T) {
    this.values = values;
    this.definition = {
      type: "enum",
      validators: [],
      enumValues: values,
    };

    // Add enum validation
    this.definition.validators.push((value) =>
      !this.values.includes(value as any) ? `must be one of: ${this.values.join(", ")}` : null
    );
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
  default(value: T[number]): this {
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
  build(): FieldDefinition<T[number]> {
    return this.definition;
  }
}

/**
 * Create an enum field
 */
export function enumType<T extends readonly string[]>(values: T): EnumFieldBuilder<T> {
  return new EnumFieldBuilder(values);
}
