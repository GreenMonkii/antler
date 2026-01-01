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
} from "./types";
import { getByPath, setByPath, getChangedPaths } from "../utils/path";
import { SubscriptionManager } from "../utils/subscription";

export class FormStore<TValues = any> implements IFormStore<TValues> {
  private state: FormState<TValues>;
  private subscriptionManager: SubscriptionManager<TValues>;
  private config: FormStoreConfig<TValues>;
  private initialValues: TValues;

  constructor(config: FormStoreConfig<TValues>) {
    this.config = config;
    this.initialValues = this.deepClone(config.initialValues);

    // Initialize state
    this.state = {
      values: this.deepClone(config.initialValues),
      errors: {},
      touched: {},
      isSubmitting: false,
      submitCount: 0,
    };

    this.subscriptionManager = new SubscriptionManager<TValues>();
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

    this.subscriptionManager.notify(this.state, changedPaths);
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

    if (error === undefined || error === "") {
      delete newErrors[path];
    } else {
      newErrors[path] = error;
    }

    this.state = {
      ...this.state,
      errors: newErrors,
    };

    this.subscriptionManager.notify(this.state, [`errors.${path}`]);
  }

  setTouched(path: string, touched: boolean): void {
    const newTouched = { ...this.state.touched };

    if (!touched) {
      delete newTouched[path];
    } else {
      newTouched[path] = true;
    }

    this.state = {
      ...this.state,
      touched: newTouched,
    };

    this.subscriptionManager.notify(this.state, [`touched.${path}`]);
  }

  setTouchedMultiple(paths: string[], touched: boolean = true): void {
    const newTouched = { ...this.state.touched };
    const changedPaths: string[] = [];

    paths.forEach((path) => {
      if (!touched) {
        delete newTouched[path];
      } else {
        newTouched[path] = true;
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
    this.state = {
      values: this.deepClone(this.initialValues),
      errors: {},
      touched: {},
      isSubmitting: false,
      submitCount: this.state.submitCount,
    };

    this.subscriptionManager.notify(this.state);
  }

  async submit(): Promise<void> {
    this.state = {
      ...this.state,
      isSubmitting: true,
    };
    this.subscriptionManager.notify(this.state, ["isSubmitting"]);

    try {
      const isValid = await this.validate();

      if (!isValid) {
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
      const errors = await this.config.validate(this.state.values);
      this.state = {
        ...this.state,
        errors: errors || {},
      };

      const errorPaths = Object.keys(errors || {}).map((path) => `errors.${path}`);
      this.subscriptionManager.notify(this.state, errorPaths);

      return Object.keys(errors || {}).length === 0;
    } catch (error) {
      return false;
    }
  }

  async validateField(path: string): Promise<void> {
    if (!this.config.validate) {
      return;
    }

    try {
      const errors = await this.config.validate(this.state.values);
      const fieldError = errors[path];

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

  isDirty(): boolean {
    return !this.deepEqual(this.state.values, this.initialValues);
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

  destroy(): void {
    this.subscriptionManager.clear();
  }
}
