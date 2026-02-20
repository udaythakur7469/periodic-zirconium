/**
 * Recursively freeze an object and all its nested properties
 */
export function deepFreeze<T>(obj: T): T {
  // Freeze the object itself
  Object.freeze(obj);

  // Get all property names (including non-enumerable)
  Object.getOwnPropertyNames(obj).forEach((prop) => {
    const value = (obj as any)[prop];

    // Recursively freeze nested objects
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  });

  return obj;
}
