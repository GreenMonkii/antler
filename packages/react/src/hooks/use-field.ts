import { useSyncExternalStore, useCallback, useMemo, useRef } from "react";
import { useAntlerContext } from "../context/antler-context";

export interface FieldState<TValue = any> {
  value: TValue;
  error: string | undefined;
  touched: boolean;
}

export interface FieldHelpers {
  setValue: (value: any) => void;
  setError: (error: string | undefined) => void;
  setTouched: (touched: boolean) => void;
}

export interface UseFieldReturn<TValue = any> {
  field: FieldState<TValue>;
  helpers: FieldHelpers;
}

export function useField<TValue = any>(name: string): UseFieldReturn<TValue> {
  const { store } = useAntlerContext();
  const snapshotRef = useRef<FieldState<TValue> | null>(null);

  const subscribe = useCallback(
    (callback: () => void) => {
      const subscription = store.subscribe(name, callback);
      return () => subscription.unsubscribe();
    },
    [store, name]
  );

  const getSnapshot = useCallback(() => {
    const value = store.getValue(name) as TValue;
    const error = store.getError(name);
    const touched = store.getTouched(name);

    const prev = snapshotRef.current;
    if (prev && prev.value === value && prev.error === error && prev.touched === touched) {
      return prev;
    }

    const snapshot = { value, error, touched };
    snapshotRef.current = snapshot;
    return snapshot;
  }, [store, name]);

  const field = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const helpers = useMemo(
    () => ({
      setValue: (value: any) => store.setValue(name, value),
      setError: (error: string | undefined) => store.setError(name, error),
      setTouched: (touched: boolean) => store.setTouched(name, touched),
    }),
    [store, name]
  );

  return { field, helpers };
}
