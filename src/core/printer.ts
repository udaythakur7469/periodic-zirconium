import { SchemaFieldMetadata } from "../types";

/**
 * Print a formatted configuration summary to console
 */
export function printConfigSummary(config: any, metadata: SchemaFieldMetadata[]): void {
  console.log("\n" + "=".repeat(60));
  console.log("Configuration Loaded:");
  console.log("=".repeat(60) + "\n");

  printObject(config, metadata, "", 0);

  console.log("\n" + "=".repeat(60) + "\n");
}

/**
 * Recursively print object with proper formatting
 */
function printObject(
  obj: any,
  metadata: SchemaFieldMetadata[],
  prefix: string,
  depth: number
): void {
  const indent = "  ".repeat(depth);

  for (const [key, value] of Object.entries(obj)) {
    const fullPath = prefix ? `${prefix}.${key}` : key;

    if (value && typeof value === "object" && !Array.isArray(value)) {
      // Nested object - print as section header
      console.log(`${indent}${capitalize(key)}:`);
      printObject(value, metadata, fullPath, depth + 1);
    } else {
      // Leaf value
      const field = metadata.find((m) => m.path === fullPath);
      const displayValue = field?.secret ? "************" : formatValue(value);
      console.log(`${indent}${key}: ${displayValue}`);
    }
  }
}

/**
 * Format a value for display
 */
function formatValue(value: any): string {
  if (value === undefined) {
    return "undefined";
  }
  if (value === null) {
    return "null";
  }
  if (typeof value === "string") {
    return value;
  }
  return String(value);
}

/**
 * Capitalize first letter of string
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
