/**
 * Strictly parse a string to a number
 * Prevents issues like Number("") === 0
 */
export function parseNumber(raw: string): number {
  const trimmed = raw.trim();

  // Check for valid number format (optional sign, digits, optional decimal)
  if (!/^[-+]?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error("must be a valid number");
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed)) {
    throw new Error("must be a valid number");
  }

  return parsed;
}

/**
 * Strictly parse a string to a boolean
 * Prevents Boolean("false") === true
 */
export function parseBoolean(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();

  if (trimmed === "true" || trimmed === "1") {
    return true;
  }

  if (trimmed === "false" || trimmed === "0") {
    return false;
  }

  throw new Error("must be a valid boolean (true/false/1/0)");
}

/**
 * Parse a string value (no transformation needed, but validates it's a string)
 */
export function parseString(raw: string): string {
  return raw;
}
