/**
 * Core type definitions for the form store.
 */

/**
 * Metadata about when and how a field was touched.
 */
export interface TouchedMetadata {
  /** Whether the field has been touched by user */
  touched: boolean;
  /** Timestamp (ms since epoch) when field was first touched */
  touchedAt?: number;
  /** How the field was touched: 'blur' or 'change' */
  touchType?: "blur" | "change";
  /** Timestamp (ms since epoch) when field value last changed */
  changedAt?: number;
}

/**
 * The form state structure.
 */
export interface FormState<TValues = any> {
  values: TValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean | undefined>;
  isSubmitting: boolean;
  submitCount: number;
  formErrors: FormError[];
}

/**
 * Represents a form-level error (non-field specific).
 * Useful for cross-field validation, server errors, and global form issues.
 */
export interface FormError {
  /** Unique identifier for the error */
  id?: string;
  /** Error message */
  message: string;
  /** Type of error: validation, async, server, etc. */
  type?: "validation" | "async" | "server" | "custom";
  /** Related field paths (for cross-field validation) */
  fields?: string[];
  /** Optional metadata */
  metadata?: Record<string, any>;
}

/**
 * Validator function that can return both field and form-level errors.
 */
export interface ValidatorResult {
  fieldErrors?: Record<string, string>;
  formErrors?: FormError[];
}

/**
 * Enhanced validation function supporting both field and form-level errors.
 */
export type ValidateFn<TValues = any> = (
  values: TValues
) => ValidatorResult | Promise<ValidatorResult>;

/**
 * Field-level validator function.
 */
export type FieldValidatorFn = (value: any) => string | undefined | Promise<string | undefined>;

/**
 * Field validator configuration.
 */
export interface FieldValidator {
  validate: FieldValidatorFn;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceMs?: number;
  /** Clear field error when user types (onChange event) */
  clearErrorOnChange?: boolean;
}

/**
 * Condition function that determines if a field should be visible.
 */
export type FieldVisibilityFn<TValues = any> = (values: TValues) => boolean;

/**
 * Condition function that determines if a field should be required.
 */
export type FieldRequiredFn<TValues = any> = (values: TValues) => boolean;

/**
 * Computed field function that derives a value from form values.
 */
export type ComputedFieldFn<TValues = any> = (values: TValues) => any;

/**
 * Configuration for a conditional field.
 */
export interface ConditionalFieldConfig<TValues = any> {
  /** Function that determines if field is visible */
  visibleWhen?: FieldVisibilityFn<TValues>;
  /** Function that determines if field is required */
  requiredWhen?: FieldRequiredFn<TValues>;
}

/**
 * Configuration for a computed field.
 */
export interface ComputedFieldConfig<TValues = any> {
  /** Function that computes the field value */
  compute: ComputedFieldFn<TValues>;
  /** Dependencies: paths that when changed should trigger recomputation */
  dependencies?: string[];
  /** Whether to immediately set computed value (default: true) */
  autoUpdate?: boolean;
}

/**
 * Callback invoked when state changes.
 */
export type StateListener<TValues = any> = (state: FormState<TValues>) => void;

/**
 * Subscription handle.
 */
export interface Subscription {
  unsubscribe: () => void;
}

/**
 * Callback invoked when a specific path changes.
 */
export type PathListener<TValues = any> = (state: FormState<TValues>, path: string) => void;

/**
 * Internal subscription entry.
 */
export interface PathSubscription<TValues = any> {
  path: string;
  listener: PathListener<TValues>;
}

/**
 * Configuration for creating a form store.
 */
export interface FormStoreConfig<TValues = any> {
  initialValues: TValues;
  /** Field-level validators, keyed by field path */
  fieldValidators?: Record<string, FieldValidator>;
  /** Form-level validation function for cross-field validation */
  validate?: ValidateFn<TValues>;
  onSubmit?: (values: TValues) => void | Promise<void>;
  /** Default validateOnChange for all fields (can be overridden per field) */
  validateOnChange?: boolean;
  /** Default validateOnBlur for all fields (can be overridden per field) */
  validateOnBlur?: boolean;
  /** Default debounce milliseconds for validateOnChange */
  debounceMs?: number;
  /** Clear all field errors before submit (before validation) */
  clearErrorsOnSubmit?: boolean;
  /** Called when form-level errors change */
  onFormErrorsChange?: (errors: FormError[]) => void;
  /** Conditional field configurations, keyed by field path */
  conditionalFields?: Record<string, ConditionalFieldConfig<TValues>>;
  /** Computed field configurations, keyed by field path */
  computedFields?: Record<string, ComputedFieldConfig<TValues>>;
}

/**
 * FormStore API.
 */
export interface IFormStore<TValues = any> {
  getState(): FormState<TValues>;
  subscribe(listener: StateListener<TValues>): Subscription;
  subscribe(path: string, listener: PathListener<TValues>): Subscription;
  setValue(path: string, value: any): void;
  setError(path: string, error: string | undefined): void;
  setTouched(path: string, touched: boolean, touchType?: "blur" | "change"): void;
  setValues(values: Partial<TValues>): void;
  reset(): void;
  submit(): Promise<void>;
  validate(): Promise<boolean>;
  validateField(path: string): Promise<void>;
  touchAll(): void;
  setFormError(error: FormError): void;
  removeFormError(id: string): void;
  clearFormErrors(): void;
  getFormErrors(): FormError[];
  arrayPush(arrayPath: string, item: any): void;
  arrayRemove(arrayPath: string, index: number): void;
  arrayInsert(arrayPath: string, index: number, item: any): void;
  arrayMove(arrayPath: string, fromIndex: number, toIndex: number): void;
  arraySwap(arrayPath: string, indexA: number, indexB: number): void;
  arraySet(arrayPath: string, index: number, item: any): void;
  arrayClear(arrayPath: string): void;
  getArrayLength(arrayPath: string): number;
  setFieldValidator(path: string, validator: FieldValidator): void;
  setConditionalField(path: string, config: ConditionalFieldConfig<TValues>): void;
  removeConditionalField(path: string): void;
  isFieldVisible(path: string): boolean;
  isFieldRequired(path: string): boolean;
  setComputedField(path: string, config: ComputedFieldConfig<TValues>): void;
  removeComputedField(path: string): void;
  getTouchedMetadata(path: string): TouchedMetadata;
  isDirty(path?: string): boolean;
  getFieldDirtyState(path: string): { changed: boolean; changedAt?: number };
}
