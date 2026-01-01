/**
 * Path utilities for deep object manipulation.
 * Supports nested paths like "user.email" or "users[0].name".
 * All operations are immutable.
 */

/**
 * Parse a path string into segments.
 */
export function parsePath(path: string): string[] {
  if (!path) return [];

  return path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);
}

/**
 * Get a value from an object using a path string.
 */
export function getByPath<T = any>(obj: any, path: string): T | undefined {
  if (!obj || !path) return undefined;

  const segments = parsePath(path);
  let current = obj;

  for (const segment of segments) {
    if (current == null) return undefined;
    current = current[segment];
  }

  return current;
}

/**
 * Set a value in an object using a path string.
 * Creates intermediate objects/arrays as needed.
 */
export function setByPath<T = any>(obj: T, path: string, value: any): T {
  if (!path) return obj;

  const segments = parsePath(path);
  if (segments.length === 0) return obj;

  // Clone the root object
  const result: any = Array.isArray(obj) ? [...obj] : { ...obj };

  let current: any = result;
  for (let i = 0; i < segments.length - 1; i++) {
    const segment = segments[i];
    const nextSegment = segments[i + 1];

    const isNextArray = /^\d+$/.test(nextSegment);
    if (current[segment] != null) {
      current[segment] = Array.isArray(current[segment])
        ? [...current[segment]]
        : { ...current[segment] };
    } else {
      current[segment] = isNextArray ? [] : {};
    }

    current = current[segment];
  }

  const lastSegment = segments[segments.length - 1];
  current[lastSegment] = value;

  return result as T;
}

/**
 * Delete a value from an object using a path string.
 */
export function deleteByPath<T = any>(obj: T, path: string): T {
  if (!path) return obj;

  const segments = parsePath(path);
  if (segments.length === 0) return obj;

  // Clone the root object
  const result: any = Array.isArray(obj) ? [...obj] : { ...obj };

  let current: any = result;
  const parents: any[] = [result];
  for (let i = 0; i < segments.length - 1; i++) {
    const segment = segments[i];

    if (current[segment] == null) {
      return result as T;
    }
    current[segment] = Array.isArray(current[segment])
      ? [...current[segment]]
      : { ...current[segment] };

    current = current[segment];
    parents.push(current);
  }

  const lastSegment = segments[segments.length - 1];
  if (Array.isArray(current)) {
    current.splice(parseInt(lastSegment, 10), 1);
  } else {
    delete current[lastSegment];
  }

  return result as T;
}

/**
 * Check if a listener path should be notified for a changed path.
 * Supports exact matches and parent/child relationships.
 * Also handles state structure paths like "errors.field", "touched.field", "values.field".
 */
export function matchesPath(listenerPath: string, changedPath: string): boolean {
  if (listenerPath === changedPath) return true;
  if (!listenerPath || !changedPath) return false;

  const listenerSegments = parsePath(listenerPath);
  const changedSegments = parsePath(changedPath);

  // Check if changedPath is a state aspect of the listener field
  // e.g., listener="email" should match changed="errors.email", "touched.email", "values.email"
  const firstChangedSegment = changedSegments[0];
  if (
    (firstChangedSegment === "errors" ||
      firstChangedSegment === "touched" ||
      firstChangedSegment === "values") &&
    changedSegments.length > 1
  ) {
    // Compare the field path after the state prefix
    const fieldSegments = changedSegments.slice(1);
    if (listenerSegments.length === fieldSegments.length) {
      return listenerSegments.every((seg, i) => seg === fieldSegments[i]);
    }
    if (listenerSegments.length < fieldSegments.length) {
      return listenerSegments.every((seg, i) => seg === fieldSegments[i]);
    }
    if (listenerSegments.length > fieldSegments.length) {
      return fieldSegments.every((seg, i) => seg === listenerSegments[i]);
    }
  }

  // Standard hierarchical path matching
  if (listenerSegments.length < changedSegments.length) {
    return listenerSegments.every((seg, i) => seg === changedSegments[i]);
  }

  if (changedSegments.length < listenerSegments.length) {
    return changedSegments.every((seg, i) => seg === listenerSegments[i]);
  }

  return false;
}

/**
 * Check if two values are shallowly equal.
 */
export function shallowEqual(a: any, b: any): boolean {
  if (a === b) return true;

  if (typeof a !== "object" || typeof b !== "object") return false;
  if (a === null || b === null) return false;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  return keysA.every((key) => a[key] === b[key]);
}

/**
 * Get all paths that have changed between two states.
 */
export function getChangedPaths(prev: any, next: any, prefix = ""): string[] {
  const changed: string[] = [];
  if (typeof prev !== "object" || typeof next !== "object" || prev === null || next === null) {
    if (prev !== next) {
      return [prefix];
    }
    return [];
  }

  const allKeys = new Set([...Object.keys(prev), ...Object.keys(next)]);

  for (const key of allKeys) {
    const currentPath = prefix ? `${prefix}.${key}` : key;
    const prevValue = prev[key];
    const nextValue = next[key];

    if (prevValue !== nextValue) {
      if (
        typeof prevValue === "object" &&
        typeof nextValue === "object" &&
        prevValue !== null &&
        nextValue !== null
      ) {
        changed.push(...getChangedPaths(prevValue, nextValue, currentPath));
      } else {
        changed.push(currentPath);
      }
    }
  }

  return changed;
}
