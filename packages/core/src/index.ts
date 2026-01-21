export { FormStore } from "./store/form-store";

export type {
  FormState,
  FormStoreConfig,
  IFormStore,
  PathListener,
  PathSubscription,
  StateListener,
  Subscription,
  FormError,
  ValidatorResult,
  ValidateFn,
  FieldValidator,
  FieldValidatorFn,
  ConditionalFieldConfig,
  ComputedFieldConfig,
  FieldVisibilityFn,
  FieldRequiredFn,
  ComputedFieldFn,
  TouchedMetadata,
} from "./store/types";

export {
  deleteByPath,
  getByPath,
  getChangedPaths,
  matchesPath,
  parsePath,
  setByPath,
  shallowEqual,
} from "./utils/path";

export {
  pushArrayItem,
  removeArrayItem,
  insertArrayItem,
  moveArrayItem,
  swapArrayItems,
  replaceArrayItem,
  clearArray,
  getArrayLength,
} from "./utils/array-helpers";

export { SubscriptionManager } from "./utils/subscription";

export { Logger, globalLogger } from "./utils/logger";
export type { LogLevel, LogEntry } from "./utils/logger";
