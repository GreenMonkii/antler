/**
 * Array manipulation utilities for form fields.
 * Provides immutable array operations for managing dynamic form fields.
 */

import { setByPath, getByPath } from "./path";

/**
 * Insert an item at a specific index in an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array (e.g., "items" or "users[0].tags")
 * @param index - Index to insert at
 * @param item - Item to insert
 * @returns New object with item inserted
 */
export function insertArrayItem<T = any>(obj: T, arrayPath: string, index: number, item: any): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  if (index < 0 || index > array.length) {
    throw new Error(`Index ${index} is out of bounds for array at "${arrayPath}"`);
  }

  const newArray = [...array];
  newArray.splice(index, 0, item);

  return setByPath(obj, arrayPath, newArray);
}

/**
 * Push an item to the end of an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @param item - Item to push
 * @returns New object with item pushed
 */
export function pushArrayItem<T = any>(obj: T, arrayPath: string, item: any): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  const newArray = [...array, item];
  return setByPath(obj, arrayPath, newArray);
}

/**
 * Remove an item at a specific index from an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @param index - Index to remove
 * @returns New object with item removed
 */
export function removeArrayItem<T = any>(obj: T, arrayPath: string, index: number): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  if (index < 0 || index >= array.length) {
    throw new Error(`Index ${index} is out of bounds for array at "${arrayPath}"`);
  }

  const newArray = [...array];
  newArray.splice(index, 1);

  return setByPath(obj, arrayPath, newArray);
}

/**
 * Move an item from one index to another in an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @param fromIndex - Current index
 * @param toIndex - New index
 * @returns New object with item moved
 */
export function moveArrayItem<T = any>(
  obj: T,
  arrayPath: string,
  fromIndex: number,
  toIndex: number
): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  if (fromIndex < 0 || fromIndex >= array.length) {
    throw new Error(`Index ${fromIndex} is out of bounds for array at "${arrayPath}"`);
  }

  if (toIndex < 0 || toIndex >= array.length) {
    throw new Error(`Index ${toIndex} is out of bounds for array at "${arrayPath}"`);
  }

  const newArray = [...array];
  const [item] = newArray.splice(fromIndex, 1);
  newArray.splice(toIndex, 0, item);

  return setByPath(obj, arrayPath, newArray);
}

/**
 * Swap two items in an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @param indexA - First index
 * @param indexB - Second index
 * @returns New object with items swapped
 */
export function swapArrayItems<T = any>(
  obj: T,
  arrayPath: string,
  indexA: number,
  indexB: number
): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  if (indexA < 0 || indexA >= array.length) {
    throw new Error(`Index ${indexA} is out of bounds for array at "${arrayPath}"`);
  }

  if (indexB < 0 || indexB >= array.length) {
    throw new Error(`Index ${indexB} is out of bounds for array at "${arrayPath}"`);
  }

  const newArray = [...array];
  [newArray[indexA], newArray[indexB]] = [newArray[indexB], newArray[indexA]];

  return setByPath(obj, arrayPath, newArray);
}

/**
 * Replace an item at a specific index in an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @param index - Index to replace
 * @param item - New item
 * @returns New object with item replaced
 */
export function replaceArrayItem<T = any>(obj: T, arrayPath: string, index: number, item: any): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  if (index < 0 || index >= array.length) {
    throw new Error(`Index ${index} is out of bounds for array at "${arrayPath}"`);
  }

  const newArray = [...array];
  newArray[index] = item;

  return setByPath(obj, arrayPath, newArray);
}

/**
 * Get the length of an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @returns Length of the array
 */
export function getArrayLength(obj: any, arrayPath: string): number {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  return array.length;
}

/**
 * Clear all items from an array field.
 * @param obj - The object containing the array
 * @param arrayPath - Path to the array
 * @returns New object with array cleared
 */
export function clearArray<T = any>(obj: T, arrayPath: string): T {
  const array = getByPath(obj, arrayPath);

  if (!Array.isArray(array)) {
    throw new Error(`Path "${arrayPath}" does not contain an array`);
  }

  return setByPath(obj, arrayPath, []);
}
