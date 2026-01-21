/**
 * Manages subscriptions to form state changes.
 */

import {
  FormState,
  PathListener,
  PathSubscription,
  StateListener,
  Subscription,
} from "../store/types";
import { getByPath, matchesPath } from "./path";
import { globalLogger } from "./logger";

export class SubscriptionManager<TValues = any> {
  private globalListeners: Set<StateListener<TValues>> = new Set();
  private pathSubscriptions: PathSubscription<TValues>[] = [];

  private previousValues = new Map<string, any>();

  subscribeGlobal(listener: StateListener<TValues>): Subscription {
    this.globalListeners.add(listener);

    return {
      unsubscribe: () => {
        this.globalListeners.delete(listener);
      },
    };
  }

  subscribePath(path: string, listener: PathListener<TValues>): Subscription {
    const subscription: PathSubscription<TValues> = {
      path,
      listener,
    };

    this.pathSubscriptions.push(subscription);

    return {
      unsubscribe: () => {
        const index = this.pathSubscriptions.indexOf(subscription);
        if (index > -1) {
          this.pathSubscriptions.splice(index, 1);
        }
        this.previousValues.delete(path);
      },
    };
  }

  notify(state: FormState<TValues>, changedPaths?: string[]): void {
    this.globalListeners.forEach((listener) => {
      try {
        listener(state);
      } catch (error) {
        // Log error but don't crash the form
        globalLogger.error("Error in global subscription listener", {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    });

    if (!changedPaths) {
      this.notifyAllPathSubscriptions(state);
      return;
    }

    for (const subscription of this.pathSubscriptions) {
      const { path, listener } = subscription;

      const shouldNotify = changedPaths.some((changedPath) => matchesPath(path, changedPath));

      if (shouldNotify) {
        const currentValue = this.getValueAtPath(state, path);
        const previousValue = this.previousValues.get(path);

        if (!this.deepEqual(currentValue, previousValue)) {
          this.previousValues.set(path, this.cloneValue(currentValue));
          try {
            listener(state, path);
          } catch (error) {
            // Log error but don't crash the form
            globalLogger.error("Error in path subscription listener", {
              path,
              error: error instanceof Error ? error.message : String(error),
            });
          }
        }
      }
    }
  }

  private notifyAllPathSubscriptions(state: FormState<TValues>): void {
    for (const subscription of this.pathSubscriptions) {
      const { path, listener } = subscription;
      const currentValue = this.getValueAtPath(state, path);
      const previousValue = this.previousValues.get(path);

      if (!this.deepEqual(currentValue, previousValue)) {
        this.previousValues.set(path, this.cloneValue(currentValue));
        try {
          listener(state, path);
        } catch (error) {
          // Log error but don't crash the form
          globalLogger.error("Error in path subscription listener", {
            path,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }
    }
  }

  private getValueAtPath(state: FormState<TValues>, path: string): any {
    const parts = path.split(".");
    const rootKey = parts[0];

    if (rootKey === "values" || rootKey === "errors" || rootKey === "touched") {
      return getByPath(state, path);
    }

    // For field paths, return a combined object with value, error, and touched
    // so that changes to any of these trigger the subscription
    return {
      value: getByPath(state.values, path),
      error: state.errors[path],
      touched: state.touched[path] || false,
    };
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

  private cloneValue(value: any): any {
    if (value == null || typeof value !== "object") {
      return value;
    }

    if (Array.isArray(value)) {
      return [...value];
    }

    return { ...value };
  }

  clear(): void {
    this.globalListeners.clear();
    this.pathSubscriptions = [];
    this.previousValues.clear();
  }

  getSubscriptionCount(): { global: number; path: number } {
    return {
      global: this.globalListeners.size,
      path: this.pathSubscriptions.length,
    };
  }
}
