import { useEffect } from "react";
import { useAntlerContext } from "../context/antler-context";
import { ConditionalFieldConfig } from "@antler/core";

/**
 * Hook to register and manage conditional field configuration.
 * Allows fields to be shown/hidden or required based on form values.
 *
 * @param fieldPath - The path to the field
 * @param config - Configuration for visibility and requirement conditions
 *
 * @example
 * ```tsx
 * useConditionalField("shippingAddress", {
 *   visibleWhen: (values) => values.useShippingAddress === true,
 *   requiredWhen: (values) => values.useShippingAddress === true,
 * });
 * ```
 */
export function useConditionalField<TValues = any>(
  fieldPath: string,
  config: ConditionalFieldConfig<TValues>
): void {
  const { store } = useAntlerContext<TValues>();

  useEffect(() => {
    store.setConditionalField(fieldPath, config);

    return () => {
      store.removeConditionalField(fieldPath);
    };
  }, [store, fieldPath, config]);
}
