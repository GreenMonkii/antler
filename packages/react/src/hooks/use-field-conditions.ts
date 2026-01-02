import { useEffect, useState } from "react";
import { useAntlerContext } from "../context/antler-context";

/**
 * Hook to check if a field should be visible based on conditional configuration.
 *
 * @param fieldPath - The path to the field
 * @returns Whether the field is currently visible
 *
 * @example
 * ```tsx
 * const isVisible = useFieldVisibility("shippingAddress");
 * if (!isVisible) return null;
 * return <input name="shippingAddress" />;
 * ```
 */
export function useFieldVisibility(fieldPath: string): boolean {
  const { store } = useAntlerContext();
  const [isVisible, setIsVisible] = useState(() => store.isFieldVisible(fieldPath));

  useEffect(() => {
    // Check initial visibility
    setIsVisible(store.isFieldVisible(fieldPath));

    // Subscribe to updates
    const subscription = store.subscribe(() => {
      setIsVisible(store.isFieldVisible(fieldPath));
    });

    return () => subscription.unsubscribe();
  }, [store, fieldPath]);

  return isVisible;
}

/**
 * Hook to check if a field should be required based on conditional configuration.
 *
 * @param fieldPath - The path to the field
 * @returns Whether the field is currently required
 *
 * @example
 * ```tsx
 * const isRequired = useFieldRequired("companyName");
 * return (
 *   <input
 *     name="companyName"
 *     required={isRequired}
 *     {...field}
 *   />
 * );
 * ```
 */
export function useFieldRequired(fieldPath: string): boolean {
  const { store } = useAntlerContext();
  const [isRequired, setIsRequired] = useState(() => store.isFieldRequired(fieldPath));

  useEffect(() => {
    // Check initial required state
    setIsRequired(store.isFieldRequired(fieldPath));

    // Subscribe to updates
    const subscription = store.subscribe(() => {
      setIsRequired(store.isFieldRequired(fieldPath));
    });

    return () => subscription.unsubscribe();
  }, [store, fieldPath]);

  return isRequired;
}

/**
 * Hook to get both visibility and required state for a field.
 *
 * @param fieldPath - The path to the field
 * @returns Object with isVisible and isRequired properties
 *
 * @example
 * ```tsx
 * const { isVisible, isRequired } = useFieldConditions("shippingAddress");
 * return (
 *   <div style={{ display: isVisible ? "block" : "none" }}>
 *     <input name="shippingAddress" required={isRequired} />
 *   </div>
 * );
 * ```
 */
export function useFieldConditions(fieldPath: string): {
  isVisible: boolean;
  isRequired: boolean;
} {
  const { store } = useAntlerContext();
  const [conditions, setConditions] = useState(() => ({
    isVisible: store.isFieldVisible(fieldPath),
    isRequired: store.isFieldRequired(fieldPath),
  }));

  useEffect(() => {
    // Update initial conditions
    setConditions({
      isVisible: store.isFieldVisible(fieldPath),
      isRequired: store.isFieldRequired(fieldPath),
    });

    // Subscribe to updates
    const subscription = store.subscribe(() => {
      setConditions({
        isVisible: store.isFieldVisible(fieldPath),
        isRequired: store.isFieldRequired(fieldPath),
      });
    });

    return () => subscription.unsubscribe();
  }, [store, fieldPath]);

  return conditions;
}
