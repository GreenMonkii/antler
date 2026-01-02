/**
 * useFieldArray hook for managing array fields in React forms.
 * Provides convenient methods for array manipulation while handling subscriptions.
 */

import { useCallback, useSyncExternalStore } from "react";
import { useForm } from "./use-form";
import { useAntlerContext } from "../context/antler-context";

/**
 * Return type for useFieldArray hook.
 */
export interface FieldArrayMethods {
  /** Push a new item to the end of the array */
  push(item: any): void;
  /** Remove an item at a specific index */
  remove(index: number): void;
  /** Insert an item at a specific index */
  insert(index: number, item: any): void;
  /** Move an item from one index to another */
  move(fromIndex: number, toIndex: number): void;
  /** Swap two items in the array */
  swap(indexA: number, indexB: number): void;
  /** Replace an item at a specific index */
  set(index: number, item: any): void;
  /** Clear all items from the array */
  clear(): void;
  /** Get the length of the array */
  length: number;
}

/**
 * Hook for managing array fields in forms.
 * Provides an intuitive API for array manipulation with automatic subscriptions.
 *
 * @param arrayPath - Path to the array field (e.g., "items" or "users[0].tags")
 * @returns Object with array manipulation methods and current length
 *
 * @example
 * const { push, remove, length } = useFieldArray("items");
 *
 * const handleAddItem = () => {
 *   push({ name: "", email: "" });
 * };
 *
 * const handleRemoveItem = (index: number) => {
 *   remove(index);
 * };
 *
 * return (
 *   <div>
 *     {Array.from({ length }).map((_, index) => (
 *       <div key={index}>
 *         <input name={`items[${index}].name`} />
 *         <button onClick={() => handleRemoveItem(index)}>Remove</button>
 *       </div>
 *     ))}
 *     <button onClick={handleAddItem}>Add Item</button>
 *   </div>
 * );
 */
export function useFieldArray(arrayPath: string): FieldArrayMethods {
  const form = useForm();
  const { store } = useAntlerContext();

  const push = useCallback(
    (item: any) => {
      form.arrayPush(arrayPath, item);
    },
    [form, arrayPath]
  );

  const remove = useCallback(
    (index: number) => {
      form.arrayRemove(arrayPath, index);
    },
    [form, arrayPath]
  );

  const insert = useCallback(
    (index: number, item: any) => {
      form.arrayInsert(arrayPath, index, item);
    },
    [form, arrayPath]
  );

  const move = useCallback(
    (fromIndex: number, toIndex: number) => {
      form.arrayMove(arrayPath, fromIndex, toIndex);
    },
    [form, arrayPath]
  );

  const swap = useCallback(
    (indexA: number, indexB: number) => {
      form.arraySwap(arrayPath, indexA, indexB);
    },
    [form, arrayPath]
  );

  const set = useCallback(
    (index: number, item: any) => {
      form.arraySet(arrayPath, index, item);
    },
    [form, arrayPath]
  );

  const clear = useCallback(() => {
    form.arrayClear(arrayPath);
  }, [form, arrayPath]);

  // Subscribe to store changes and recompute length
  const length = useSyncExternalStore(
    (callback) => {
      // Subscribe to the array path changes
      const subscription = store.subscribe(arrayPath, callback);
      return () => subscription.unsubscribe();
    },
    () => {
      // Get the current length from the store
      return form.getArrayLength(arrayPath);
    }
  );

  return {
    push,
    remove,
    insert,
    move,
    swap,
    set,
    clear,
    length,
  };
}
