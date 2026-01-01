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

  return {
    store,
    submit,
    reset,
    validate,
    isValid,
    isDirty,
  };
}
