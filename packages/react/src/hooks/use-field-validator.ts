/**
 * useFieldValidator hook for configuring field-level validation in React.
 * Allows setting up validators with validateOnChange/validateOnBlur and debouncing.
 */

import { useEffect } from "react";
import { useForm } from "./use-form";
import { FieldValidator } from "@antler/core";

/**
 * Configuration for a field validator.
 */
export interface FieldValidatorConfig {
  /** Validation function that returns error message or undefined */
  validate: (value: any) => string | undefined | Promise<string | undefined>;
  /** Validate on field value change */
  validateOnChange?: boolean;
  /** Validate on field blur (when touched) */
  validateOnBlur?: boolean;
  /** Debounce time in milliseconds for validateOnChange */
  debounceMs?: number;
}

/**
 * Hook to configure field-level validation with automatic debouncing and timing.
 *
 * @param fieldPath - Path to the field (e.g., "email" or "user.email")
 * @param config - Validator configuration
 *
 * @example
 * useFieldValidator("email", {
 *   validate: (value) => {
 *     if (!value) return "Email is required";
 *     if (!value.includes("@")) return "Invalid email";
 *     return undefined;
 *   },
 *   validateOnChange: true,
 *   validateOnBlur: true,
 *   debounceMs: 300,
 * });
 */
export function useFieldValidator(fieldPath: string, config: FieldValidatorConfig): void {
  const { store } = useForm();

  useEffect(() => {
    const validator: FieldValidator = {
      validate: config.validate,
      validateOnChange: config.validateOnChange,
      validateOnBlur: config.validateOnBlur,
      debounceMs: config.debounceMs,
    };

    store.setFieldValidator(fieldPath, validator);
  }, [fieldPath, config, store]);
}

/**
 * Hook to set up multiple field validators at once.
 * Useful for setting up validation for an entire form in one place.
 *
 * @param validators - Object mapping field paths to validator configs
 *
 * @example
 * useFieldValidators({
 *   email: {
 *     validate: (v) => !v ? "Required" : undefined,
 *     validateOnChange: true,
 *     debounceMs: 300,
 *   },
 *   password: {
 *     validate: (v) => v && v.length < 8 ? "Min 8 chars" : undefined,
 *     validateOnChange: true,
 *   },
 * });
 */
export function useFieldValidators(validators: Record<string, FieldValidatorConfig>): void {
  const { store } = useForm();

  useEffect(() => {
    Object.entries(validators).forEach(([path, config]) => {
      const validator: FieldValidator = {
        validate: config.validate,
        validateOnChange: config.validateOnChange,
        validateOnBlur: config.validateOnBlur,
        debounceMs: config.debounceMs,
      };
      store.setFieldValidator(path, validator);
    });
  }, [validators, store]);
}
