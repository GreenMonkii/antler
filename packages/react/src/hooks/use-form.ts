import { useCallback } from "react";
import { FormStore } from "@antler/core";
import { useAntlerContext } from "../context/antler-context";

export interface UseFormReturn<TValues = any> {
  store: FormStore<TValues>;
  submit: () => Promise<void>;
  reset: () => void;
  validate: () => Promise<boolean>;
  isValid: () => boolean;
  isDirty: () => boolean;
  touchAll: () => void;
  arrayPush: (arrayPath: string, item: any) => void;
  arrayRemove: (arrayPath: string, index: number) => void;
  arrayInsert: (arrayPath: string, index: number, item: any) => void;
  arrayMove: (arrayPath: string, fromIndex: number, toIndex: number) => void;
  arraySwap: (arrayPath: string, indexA: number, indexB: number) => void;
  arraySet: (arrayPath: string, index: number, item: any) => void;
  arrayClear: (arrayPath: string) => void;
  getArrayLength: (arrayPath: string) => number;
}

export function useForm<TValues = any>(): UseFormReturn<TValues> {
  const { store } = useAntlerContext<TValues>();

  const submit = useCallback(async () => {
    await store.submit();
  }, [store]);

  const reset = useCallback(() => {
    store.reset();
  }, [store]);

  const validate = useCallback(async () => {
    return await store.validate();
  }, [store]);

  const isValid = useCallback(() => {
    return store.isValid();
  }, [store]);

  const isDirty = useCallback(() => {
    return store.isDirty();
  }, [store]);

  const touchAll = useCallback(() => {
    store.touchAll();
  }, [store]);

  const arrayPush = useCallback(
    (arrayPath: string, item: any) => {
      store.arrayPush(arrayPath, item);
    },
    [store]
  );

  const arrayRemove = useCallback(
    (arrayPath: string, index: number) => {
      store.arrayRemove(arrayPath, index);
    },
    [store]
  );

  const arrayInsert = useCallback(
    (arrayPath: string, index: number, item: any) => {
      store.arrayInsert(arrayPath, index, item);
    },
    [store]
  );

  const arrayMove = useCallback(
    (arrayPath: string, fromIndex: number, toIndex: number) => {
      store.arrayMove(arrayPath, fromIndex, toIndex);
    },
    [store]
  );

  const arraySwap = useCallback(
    (arrayPath: string, indexA: number, indexB: number) => {
      store.arraySwap(arrayPath, indexA, indexB);
    },
    [store]
  );

  const arraySet = useCallback(
    (arrayPath: string, index: number, item: any) => {
      store.arraySet(arrayPath, index, item);
    },
    [store]
  );

  const arrayClear = useCallback(
    (arrayPath: string) => {
      store.arrayClear(arrayPath);
    },
    [store]
  );

  const getArrayLength = useCallback(
    (arrayPath: string) => {
      return store.getArrayLength(arrayPath);
    },
    [store]
  );

  return {
    store,
    submit,
    reset,
    validate,
    isValid,
    isDirty,
    touchAll,
    arrayPush,
    arrayRemove,
    arrayInsert,
    arrayMove,
    arraySwap,
    arraySet,
    arrayClear,
    getArrayLength,
  };
}
