import { useEffect } from "react";
import { ComputedFieldConfig } from "@antler/core";
import { useAntlerContext } from "../context/antler-context";

/**
 * Hook to register and manage computed fields.
 * Computed fields automatically derive their values from other form fields.
 *
 * @param fieldPath - The path to the computed field
 * @param config - Configuration for the computation and dependencies
 *
 * @example
 * ```tsx
 * // Auto-compute full name from first and last name
 * useComputedField("fullName", {
 *   compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
 *   dependencies: ["firstName", "lastName"],
 *   autoUpdate: true,
 * });
 * ```
 *
 * @example
 * ```tsx
 * // Compute total price from quantity and price
 * useComputedField("lineItems.0.total", {
 *   compute: (values) => {
 *     const item = values.lineItems?.[0];
 *     return (item?.quantity || 0) * (item?.price || 0);
 *   },
 *   dependencies: ["lineItems.0.quantity", "lineItems.0.price"],
 * });
 * ```
 */
export function useComputedField<TValues = any>(
  fieldPath: string,
  config: ComputedFieldConfig<TValues>
): void {
  const { store } = useAntlerContext<TValues>();

  useEffect(() => {
    store.setComputedField(fieldPath, config);

    return () => {
      store.removeComputedField(fieldPath);
    };
  }, [store, fieldPath, config]);
}
