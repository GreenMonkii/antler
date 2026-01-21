/// <reference lib="dom" />
/**
 * Core state manager for forms.
 * Framework-agnostic with path-based subscriptions.
 */

import {
  FormState,
  FormStoreConfig,
  IFormStore,
  PathListener,
  StateListener,
  Subscription,
  FormError,
  ValidatorResult,
  FieldValidator,
  ConditionalFieldConfig,
  ComputedFieldConfig,
  TouchedMetadata,
} from "./types";
import { getByPath, setByPath, getChangedPaths } from "../utils/path";
import { SubscriptionManager } from "../utils/subscription";
import { globalLogger } from "../utils/logger";
import {
  pushArrayItem,
  removeArrayItem,
  insertArrayItem,
  moveArrayItem,
  swapArrayItems,
  replaceArrayItem,
  clearArray,
  getArrayLength,
} from "../utils/array-helpers";

export class FormStore<TValues = any> implements IFormStore<TValues> {
  private state: FormState<TValues>;
  private subscriptionManager: SubscriptionManager<TValues>;
  private config: FormStoreConfig<TValues>;
  private initialValues: TValues;
  private debounceTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();
  private fieldValidators: Map<string, FieldValidator> = new Map();
  private conditionalFields: Map<string, ConditionalFieldConfig<TValues>> = new Map();
  private computedFields: Map<string, ComputedFieldConfig<TValues>> = new Map();
  private touchedMetadata: Map<
    string,
    { touched: boolean; touchedAt?: number; touchType?: "blur" | "change"; changedAt?: number }
  > = new Map();
  private defaultUntouchedMetadata: TouchedMetadata = { touched: false };

  constructor(config: FormStoreConfig<TValues>) {
    this.config = config;
    this.initialValues = this.deepClone(config.initialValues);

    // Initialize field validators
    if (config.fieldValidators) {
      Object.entries(config.fieldValidators).forEach(([path, validator]) => {
        this.fieldValidators.set(path, validator);
      });
    }

    // Initialize conditional fields
    if (config.conditionalFields) {
      Object.entries(config.conditionalFields).forEach(([path, config]) => {
        this.conditionalFields.set(path, config);
      });
    }

    // Initialize computed fields
    if (config.computedFields) {
      Object.entries(config.computedFields).forEach(([path, config]) => {
        this.computedFields.set(path, config);
      });
    }

    // Initialize state
    this.state = {
      values: this.deepClone(config.initialValues),
      errors: {},
      touched: {},
      isSubmitting: false,
      submitCount: 0,
      formErrors: [],
    };

    this.subscriptionManager = new SubscriptionManager<TValues>();

    // Initialize computed fields with their initial values
    this.initializeComputedFields();
  }

  getState(): FormState<TValues> {
    return this.state;
  }

  subscribe(listener: StateListener<TValues>): Subscription;
  subscribe(path: string, listener: PathListener<TValues>): Subscription;
  subscribe(
    pathOrListener: string | StateListener<TValues>,
    listener?: PathListener<TValues>
  ): Subscription {
    if (typeof pathOrListener === "function") {
      return this.subscriptionManager.subscribeGlobal(pathOrListener);
    }

    if (typeof pathOrListener === "string" && listener) {
      return this.subscriptionManager.subscribePath(pathOrListener, listener);
    }

    throw new Error("Invalid subscription arguments");
  }

  setValue(path: string, value: any): void {
    const newValues = setByPath(this.state.values, path, value);

    this.state = {
      ...this.state,
      values: newValues,
    };

    const changedPaths = [path];

    // Track that value changed (for dirty detection)
    const now = Date.now();
    const existing = this.touchedMetadata.get(path);
    this.touchedMetadata.set(path, {
      touched: existing?.touched ?? false,
      touchedAt: existing?.touchedAt,
      touchType: existing?.touchType || "change",
      changedAt: now,
    });

    // Clear error on change if configured
    const validator = this.fieldValidators.get(path);
    if (validator?.clearErrorOnChange) {
      this.setError(path, undefined);
      changedPaths.push(`errors.${path}`);
    }

    // Update computed fields BEFORE notifying subscribers and collect affected paths
    const allUpdatedComputedFields = this.updateComputedFieldsRecursive(path);

    // Include computed field paths in notifications
    changedPaths.push(...allUpdatedComputedFields);

    this.subscriptionManager.notify(this.state, changedPaths);

    // Trigger field validation if validateOnChange is enabled
    this.validateFieldOnChange(path);
  }

  setValues(values: Partial<TValues>): void {
    const previousValues = this.state.values;

    this.state = {
      ...this.state,
      values: {
        ...this.state.values,
        ...values,
      } as TValues,
    };

    const changedPaths = getChangedPaths(previousValues, this.state.values);

    this.subscriptionManager.notify(this.state, changedPaths);
  }

  setError(path: string, error: string | undefined): void {
    const newErrors = { ...this.state.errors };

    // Handle null, undefined, and empty string as "no error"
    if (error === undefined || error === "" || error === null) {
      delete newErrors[path];
    } else if (typeof error === "string") {
      newErrors[path] = error;
    }
    // Ignore non-string, non-null errors to handle invalid formats gracefully

    this.state = {
      ...this.state,
      errors: newErrors,
    };

    this.subscriptionManager.notify(this.state, [`errors.${path}`]);
  }

  setTouched(path: string, touched: boolean, touchType?: "blur" | "change"): void {
    const newTouched = { ...this.state.touched };

    if (!touched) {
      delete newTouched[path];
      this.touchedMetadata.delete(path);
    } else {
      newTouched[path] = true;

      // Track touched metadata
      const existing = this.touchedMetadata.get(path);
      const now = Date.now();

      this.touchedMetadata.set(path, {
        touched: true,
        touchedAt: existing?.touchedAt ?? now,
        touchType: touchType || existing?.touchType || "blur",
        changedAt: existing?.changedAt,
      });
    }

    this.state = {
      ...this.state,
      touched: newTouched,
    };

    this.subscriptionManager.notify(this.state, [`touched.${path}`]);

    // Trigger field validation if validateOnBlur is enabled
    if (touched) {
      this.validateFieldOnBlur(path);
    }
  }

  setTouchedMultiple(paths: string[], touched: boolean = true): void {
    const newTouched = { ...this.state.touched };
    const changedPaths: string[] = [];
    const now = Date.now();

    paths.forEach((path) => {
      if (!touched) {
        delete newTouched[path];
        this.touchedMetadata.delete(path);
      } else {
        newTouched[path] = true;

        // Track touched metadata
        const existing = this.touchedMetadata.get(path);
        this.touchedMetadata.set(path, {
          touched: true,
          touchedAt: existing?.touchedAt ?? now,
          touchType: existing?.touchType || "blur",
          changedAt: existing?.changedAt,
        });
      }
      changedPaths.push(`touched.${path}`);
    });

    this.state = {
      ...this.state,
      touched: newTouched,
    };

    this.subscriptionManager.notify(this.state, changedPaths);
  }

  reset(): void {
    // Clear all pending debounce timers before reset
    this.debounceTimers.forEach((timer) => {
      clearTimeout(timer);
    });
    this.debounceTimers.clear();

    this.state = {
      values: this.deepClone(this.initialValues),
      errors: {},
      touched: {},
      isSubmitting: false,
      submitCount: this.state.submitCount,
      formErrors: [],
    };

    // Clear touched metadata on reset
    this.touchedMetadata.clear();

    this.subscriptionManager.notify(this.state);
  }

  async submit(): Promise<void> {
    // Clear errors before submit if configured
    if (this.config.clearErrorsOnSubmit) {
      this.state = {
        ...this.state,
        errors: {},
      };
      this.subscriptionManager.notify(this.state, ["errors"]);
    }

    this.state = {
      ...this.state,
      isSubmitting: true,
    };
    this.subscriptionManager.notify(this.state, ["isSubmitting"]);

    try {
      const isValid = await this.validate();

      if (!isValid) {
        // Automatically touch all fields so validation errors display
        this.touchAll();
        throw new Error("Form validation failed");
      }

      // Call the submit handler if provided
      if (this.config.onSubmit) {
        await this.config.onSubmit(this.state.values);
      }
      this.state = {
        ...this.state,
        isSubmitting: false,
        submitCount: this.state.submitCount + 1,
      };
      this.subscriptionManager.notify(this.state, ["isSubmitting", "submitCount"]);
    } catch (error) {
      this.state = {
        ...this.state,
        isSubmitting: false,
      };
      this.subscriptionManager.notify(this.state, ["isSubmitting"]);

      throw error;
    }
  }

  async validate(): Promise<boolean> {
    if (!this.config.validate) {
      return true;
    }

    try {
      const result = await this.config.validate(this.state.values);

      // Handle both legacy and new validation formats
      const validatorResult = this.normalizeValidatorResult(result);

      this.state = {
        ...this.state,
        errors: validatorResult.fieldErrors || {},
        formErrors: validatorResult.formErrors || [],
      };

      const errorPaths = Object.keys(validatorResult.fieldErrors || {}).map(
        (path) => `errors.${path}`
      );
      errorPaths.push("formErrors");

      this.subscriptionManager.notify(this.state, errorPaths);

      return (
        Object.keys(validatorResult.fieldErrors || {}).length === 0 &&
        (validatorResult.formErrors || []).length === 0
      );
    } catch (error) {
      return false;
    }
  }

  private normalizeValidatorResult(
    result: ValidatorResult | Record<string, string> | any
  ): ValidatorResult {
    // If it's the legacy format (plain object of field errors), convert it
    const hasFieldErrors = "fieldErrors" in result;
    const hasFormErrors = "formErrors" in result;

    if (!hasFieldErrors && !hasFormErrors) {
      return {
        fieldErrors: result as Record<string, string>,
        formErrors: [],
      };
    }
    // New format
    return result as ValidatorResult;
  }

  async validateField(path: string): Promise<void> {
    if (!this.config.validate) {
      return;
    }

    try {
      const result = await this.config.validate(this.state.values);
      const validatorResult = this.normalizeValidatorResult(result);
      const fieldError = validatorResult.fieldErrors?.[path];

      this.setError(path, fieldError);
    } catch (error) {}
  }

  getValue(path: string): any {
    return getByPath(this.state.values, path);
  }

  getError(path: string): string | undefined {
    return this.state.errors[path];
  }

  getTouched(path: string): boolean {
    return this.state.touched[path] || false;
  }

  isValid(): boolean {
    return Object.keys(this.state.errors).length === 0;
  }

  isDirty(path?: string): boolean {
    if (path === undefined) {
      // Form-level dirty: check if any value differs from initial
      return !this.deepEqual(this.state.values, this.initialValues);
    }

    // Per-field dirty: check if field value differs from initial
    const currentValue = this.getValue(path);
    const initialValue = getByPath(this.initialValues, path);
    return !this.deepEqual(currentValue, initialValue);
  }

  getFieldMeta(path: string) {
    return {
      value: this.getValue(path),
      error: this.getError(path),
      touched: this.getTouched(path),
    };
  }

  private deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== "object") {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.deepClone(item)) as any;
    }

    const cloned: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = this.deepClone(obj[key]);
      }
    }

    return cloned;
  }

  private deepEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (typeof a !== "object" || typeof b !== "object") return false;

    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      return a.every((item, index) => this.deepEqual(item, b[index]));
    }

    if (Array.isArray(a) || Array.isArray(b)) return false;

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) return false;

    return keysA.every((key) => this.deepEqual(a[key], b[key]));
  }

  touchAll(): void {
    const allPaths = this.getAllFieldPaths(this.state.values);
    this.setTouchedMultiple(allPaths, true);
  }

  private getAllFieldPaths(obj: any, prefix: string = ""): string[] {
    const paths: string[] = [];

    if (obj === null || typeof obj !== "object") {
      return paths;
    }

    if (Array.isArray(obj)) {
      obj.forEach((item, index) => {
        const path = prefix ? `${prefix}.${index}` : `${index}`;
        paths.push(path);
        paths.push(...this.getAllFieldPaths(item, path));
      });
    } else {
      Object.keys(obj).forEach((key) => {
        const path = prefix ? `${prefix}.${key}` : key;
        paths.push(path);
        paths.push(...this.getAllFieldPaths(obj[key], path));
      });
    }

    return paths;
  }

  setFormError(error: FormError): void {
    // Generate an ID if not provided
    const errorWithId: FormError = {
      ...error,
      id: error.id || `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    // Add or replace error with same ID
    const existingIndex = this.state.formErrors.findIndex((e) => e.id === errorWithId.id);
    let newFormErrors: FormError[];

    if (existingIndex >= 0) {
      newFormErrors = [...this.state.formErrors];
      newFormErrors[existingIndex] = errorWithId;
    } else {
      newFormErrors = [...this.state.formErrors, errorWithId];
    }

    this.state = {
      ...this.state,
      formErrors: newFormErrors,
    };

    this.subscriptionManager.notify(this.state, ["formErrors"]);
    this.config.onFormErrorsChange?.(newFormErrors);
  }

  removeFormError(id: string): void {
    const newFormErrors = this.state.formErrors.filter((e) => e.id !== id);

    if (newFormErrors.length === this.state.formErrors.length) {
      return; // No change
    }

    this.state = {
      ...this.state,
      formErrors: newFormErrors,
    };

    this.subscriptionManager.notify(this.state, ["formErrors"]);
    this.config.onFormErrorsChange?.(newFormErrors);
  }

  clearFormErrors(): void {
    if (this.state.formErrors.length === 0) {
      return; // No change
    }

    this.state = {
      ...this.state,
      formErrors: [],
    };

    this.subscriptionManager.notify(this.state, ["formErrors"]);
    this.config.onFormErrorsChange?.([]);
  }

  getFormErrors(): FormError[] {
    return this.state.formErrors;
  }

  /**
   * Push a new item to the end of an array field.
   */
  arrayPush(arrayPath: string, item: any): void {
    this.state = {
      ...this.state,
      values: pushArrayItem(this.state.values, arrayPath, item),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Remove an item from an array field by index.
   */
  arrayRemove(arrayPath: string, index: number): void {
    this.state = {
      ...this.state,
      values: removeArrayItem(this.state.values, arrayPath, index),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Insert an item into an array field at a specific index.
   */
  arrayInsert(arrayPath: string, index: number, item: any): void {
    this.state = {
      ...this.state,
      values: insertArrayItem(this.state.values, arrayPath, index, item),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Move an item within an array field from one index to another.
   */
  arrayMove(arrayPath: string, fromIndex: number, toIndex: number): void {
    this.state = {
      ...this.state,
      values: moveArrayItem(this.state.values, arrayPath, fromIndex, toIndex),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Swap two items in an array field.
   */
  arraySwap(arrayPath: string, indexA: number, indexB: number): void {
    this.state = {
      ...this.state,
      values: swapArrayItems(this.state.values, arrayPath, indexA, indexB),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Replace an item in an array field.
   */
  arraySet(arrayPath: string, index: number, item: any): void {
    this.state = {
      ...this.state,
      values: replaceArrayItem(this.state.values, arrayPath, index, item),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Clear all items from an array field.
   */
  arrayClear(arrayPath: string): void {
    this.state = {
      ...this.state,
      values: clearArray(this.state.values, arrayPath),
    };
    this.subscriptionManager.notify(this.state, [arrayPath]);
  }

  /**
   * Get the length of an array field.
   */
  getArrayLength(arrayPath: string): number {
    return getArrayLength(this.state.values, arrayPath);
  }

  private validateFieldOnChange(path: string): void {
    const validator = this.fieldValidators.get(path);
    if (!validator) return;

    const shouldValidate = validator.validateOnChange ?? this.config.validateOnChange ?? false;
    if (!shouldValidate) return;

    // Clear existing debounce timer for this field
    const existingTimer = this.debounceTimers.get(path);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const debounceMs = validator.debounceMs ?? this.config.debounceMs ?? 0;

    if (debounceMs === 0) {
      // No debounce - validate immediately
      this.performFieldValidation(path).catch((error) => {
        globalLogger.error(`Field validation error for "${path}"`, {
          error: error instanceof Error ? error.message : String(error),
        });
      });
    } else {
      // Debounce validation
      const timer = setTimeout(async () => {
        try {
          await this.performFieldValidation(path);
        } catch (error) {
          globalLogger.error(`Debounced field validation error for "${path}"`, {
            error: error instanceof Error ? error.message : String(error),
          });
        } finally {
          this.debounceTimers.delete(path);
        }
      }, debounceMs);

      this.debounceTimers.set(path, timer);
    }
  }

  private validateFieldOnBlur(path: string): void {
    const validator = this.fieldValidators.get(path);
    if (!validator) return;

    const shouldValidate = validator.validateOnBlur ?? this.config.validateOnBlur ?? false;
    if (!shouldValidate) return;

    this.performFieldValidation(path).catch((error) => {
      globalLogger.error(`Field validation error on blur for "${path}"`, {
        error: error instanceof Error ? error.message : String(error),
      });
    });
  }

  private async performFieldValidation(path: string): Promise<void> {
    const validator = this.fieldValidators.get(path);
    if (!validator) return;

    try {
      const value = this.getValue(path);
      const error = await validator.validate(value);
      this.setError(path, error);
    } catch (err) {
      // Log the error but don't crash the form
      // Validator errors should not break form functionality
      globalLogger.error(`Validation function error for field "${path}"`, {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  setFieldValidator(path: string, validator: FieldValidator): void {
    this.fieldValidators.set(path, validator);
  }

  setConditionalField(path: string, config: ConditionalFieldConfig<TValues>): void {
    this.conditionalFields.set(path, config);
  }

  removeConditionalField(path: string): void {
    this.conditionalFields.delete(path);
  }

  isFieldVisible(path: string): boolean {
    const config = this.conditionalFields.get(path);
    if (!config || !config.visibleWhen) {
      return true;
    }
    return config.visibleWhen(this.state.values);
  }

  isFieldRequired(path: string): boolean {
    const config = this.conditionalFields.get(path);
    if (!config || !config.requiredWhen) {
      return false;
    }
    return config.requiredWhen(this.state.values);
  }

  setComputedField(path: string, config: ComputedFieldConfig<TValues>): void {
    this.computedFields.set(path, config);
    // Initialize the computed field value
    if (config.autoUpdate !== false) {
      this.updateComputedField(path);
    }
  }

  removeComputedField(path: string): void {
    this.computedFields.delete(path);
  }

  private initializeComputedFields(): void {
    this.computedFields.forEach((config, path) => {
      if (config.autoUpdate !== false) {
        this.updateComputedField(path);
      }
    });
  }

  private updateComputedFieldsRecursive(changedPath: string): string[] {
    const updatedFields: string[] = [];
    const toProcess: string[] = [changedPath];
    const processed = new Set<string>();

    while (toProcess.length > 0) {
      const currentPath = toProcess.shift()!;
      if (processed.has(currentPath)) continue;
      processed.add(currentPath);

      // Find all computed fields that depend on the current path
      this.computedFields.forEach((config, computedPath) => {
        if (!config.dependencies || config.dependencies.length === 0) {
          // No dependencies specified - recompute on any change
          const prevValue = this.getValue(computedPath);
          this.updateComputedField(computedPath);
          const newValue = this.getValue(computedPath);

          if (!this.deepEqual(prevValue, newValue)) {
            updatedFields.push(computedPath);
            toProcess.push(computedPath);
          }
        } else if (config.dependencies.some((dep) => currentPath.startsWith(dep))) {
          // Dependencies match
          const prevValue = this.getValue(computedPath);
          this.updateComputedField(computedPath);
          const newValue = this.getValue(computedPath);

          if (!this.deepEqual(prevValue, newValue)) {
            updatedFields.push(computedPath);
            toProcess.push(computedPath);
          }
        }
      });
    }

    return updatedFields;
  }

  private updateComputedField(path: string): void {
    const config = this.computedFields.get(path);
    if (!config) return;

    try {
      const newValue = config.compute(this.state.values);
      const currentValue = this.getValue(path);

      // Only update if the computed value actually changed
      if (!this.deepEqual(newValue, currentValue)) {
        const newValues = setByPath(this.state.values, path, newValue);
        this.state = {
          ...this.state,
          values: newValues,
        };
        this.subscriptionManager.notify(this.state, [path]);
      }
    } catch (error) {
      // Silently ignore computation errors
    }
  }

  getTouchedMetadata(path: string): TouchedMetadata {
    const metadata = this.touchedMetadata.get(path);
    if (metadata) {
      return metadata;
    }
    return this.defaultUntouchedMetadata;
  }

  getFieldDirtyState(path: string): { changed: boolean; changedAt?: number } {
    const metadata = this.touchedMetadata.get(path);
    return {
      changed: this.isDirty(path),
      changedAt: metadata?.changedAt,
    };
  }

  destroy(): void {
    // Clear all debounce timers
    this.debounceTimers.forEach((timer) => clearTimeout(timer));
    this.debounceTimers.clear();
    this.subscriptionManager.clear();
  }
}
