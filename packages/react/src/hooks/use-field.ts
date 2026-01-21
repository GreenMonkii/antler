import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import { useAntlerContext } from "../context/antler-context";

export interface FieldState<TValue = any> {
  value: TValue;
  error: string | undefined;
  touched: boolean;
  dirty: boolean;
  touchedAt?: number;
  touchType?: "blur" | "change";
  changedAt?: number;
}

export interface FieldHelpers {
  setValue: (value: any) => void;
  setError: (error: string | undefined) => void;
  setTouched: (touched: boolean, touchType?: "blur" | "change") => void;
  handleBlur: () => void;
  handleChange: (value: any) => void;
}

export interface InputProps {
  value: any;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  onBlur: () => void;
}

export interface UseFieldReturn<TValue = any> {
  field: FieldState<TValue>;
  helpers: FieldHelpers;
  inputProps: InputProps;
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
    const dirty = store.isDirty(name);
    const metadata = store.getTouchedMetadata(name);

    const prev = snapshotRef.current;
    if (
      prev &&
      prev.value === value &&
      prev.error === error &&
      prev.touched === touched &&
      prev.dirty === dirty &&
      prev.touchedAt === metadata.touchedAt &&
      prev.touchType === metadata.touchType &&
      prev.changedAt === metadata.changedAt
    ) {
      return prev;
    }

    const snapshot: FieldState<TValue> = {
      value,
      error,
      touched,
      dirty,
      touchedAt: metadata.touchedAt,
      touchType: metadata.touchType,
      changedAt: metadata.changedAt,
    };
    snapshotRef.current = snapshot;
    return snapshot;
  }, [store, name]);

  const field = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const helpers = useMemo(
    () => ({
      setValue: (value: any) => store.setValue(name, value),
      setError: (error: string | undefined) => store.setError(name, error),
      setTouched: (touched: boolean, touchType?: "blur" | "change") =>
        store.setTouched(name, touched, touchType),
      handleBlur: () => store.setTouched(name, true, "blur"),
      handleChange: (value: any) => store.setValue(name, value),
    }),
    [store, name]
  );

  const inputProps = useMemo<InputProps>(
    () => ({
      value: field.value ?? "",
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
      ) => {
        helpers.handleChange(e.target.value);
      },
      onBlur: helpers.handleBlur,
    }),
    [field.value, helpers]
  );

  return { field, helpers, inputProps };
}
