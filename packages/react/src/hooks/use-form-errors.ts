import { useSyncExternalStore, useCallback } from "react";
import { FormError } from "@antler/core";
import { useAntlerContext } from "../context/antler-context";

export interface UseFormErrorsReturn {
  formErrors: FormError[];
  hasFormErrors: boolean;
  getErrorsByType: (type: FormError["type"]) => FormError[];
  getErrorsByField: (field: string) => FormError[];
  hasErrorForField: (field: string) => boolean;
}

/**
 * Hook to subscribe to form-level errors.
 * Only re-renders when form errors change.
 *
 * @example
 * const { formErrors, hasFormErrors } = useFormErrors();
 *
 * return (
 *   <>
 *     {hasFormErrors && (
 *       <div className="form-errors">
 *         {formErrors.map(error => (
 *           <div key={error.id}>{error.message}</div>
 *         ))}
 *       </div>
 *     )}
 *   </>
 * );
 */
export function useFormErrors(): UseFormErrorsReturn {
  const { store } = useAntlerContext();

  const subscribe = useCallback(
    (callback: () => void) => {
      const subscription = store.subscribe("formErrors", callback);
      return () => subscription.unsubscribe();
    },
    [store]
  );

  const getSnapshot = useCallback(() => {
    return store.getFormErrors();
  }, [store]);

  const formErrors = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const getErrorsByType = useCallback(
    (type: FormError["type"]) => {
      return formErrors.filter((error) => error.type === type);
    },
    [formErrors]
  );

  const getErrorsByField = useCallback(
    (field: string) => {
      return formErrors.filter((error) => error.fields?.includes(field));
    },
    [formErrors]
  );

  const hasErrorForField = useCallback(
    (field: string) => {
      return formErrors.some((error) => error.fields?.includes(field));
    },
    [formErrors]
  );

  return {
    formErrors,
    hasFormErrors: formErrors.length > 0,
    getErrorsByType,
    getErrorsByField,
    hasErrorForField,
  };
}
