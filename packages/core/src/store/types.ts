/**
 * Core type definitions for the form store.
 */

/**
 * The form state structure.
 */
export interface FormState<TValues = any> {
  values: TValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean | undefined>;
  isSubmitting: boolean;
  submitCount: number;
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
  validate?: (values: TValues) => Record<string, string> | Promise<Record<string, string>>;
  onSubmit?: (values: TValues) => void | Promise<void>;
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
  setTouched(path: string, touched: boolean): void;
  setValues(values: Partial<TValues>): void;
  reset(): void;
  submit(): Promise<void>;
  validate(): Promise<boolean>;
  validateField(path: string): Promise<void>;
}
