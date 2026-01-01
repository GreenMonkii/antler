# @antler/core

Framework-agnostic form state management engine for Antler.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Overview

`@antler/core` is a pure TypeScript form state manager with zero dependencies. It provides:

- Framework-agnostic core (no React, Vue, or framework dependencies)
- Fine-grained subscriptions with path-based observers
- Full TypeScript support with type inference
- Immutable state updates
- Observer pattern for predictable state changes

## Installation

```bash
pnpm add @antler/core
# or
npm install @antler/core
# or
yarn add @antler/core
```

## Quick Start

```typescript
import { FormStore } from "@antler/core";

const store = new FormStore({
  initialValues: {
    username: "",
    email: "",
    profile: {
      firstName: "",
      lastName: "",
    },
  },
});

store.setValue("username", "johndoe");
store.setValue("profile.firstName", "John");

const state = store.getState();
console.log(state.values);

const unsubscribe = store.subscribe("username", (state, path) => {
  console.log("Username changed:", store.getValue("username"));
});

unsubscribe.unsubscribe();
store.destroy();
```

## Core Concepts

### FormStore

The main class that manages form state and notifies subscribers.

```typescript
interface FormStoreConfig<TValues> {
  initialValues: TValues;
  validate?: (values: TValues) => Record<string, string> | Promise<Record<string, string>>;
  onSubmit?: (values: TValues) => void | Promise<void>;
}
```

### State Structure

```typescript
interface FormState<TValues> {
  values: TValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean | undefined>;
  isSubmitting: boolean;
  submitCount: number;
}
```

### Path-Based Access

Access nested values using dot notation or array indices:

```typescript
store.setValue("user.email", "john@example.com");
store.setValue("users[0].name", "John");
store.setValue("items[1][2]", "value");

const email = store.getValue("user.email");
```

## API Reference

### Methods

#### `getState(): FormState<TValues>`

Get a snapshot of the current form state.

```typescript
const state = store.getState();
console.log(state.values, state.errors, state.touched);
```

#### `subscribe(listener: StateListener): Subscription`

Subscribe to all state changes.

```typescript
const unsubscribe = store.subscribe((state) => {
  console.log("State changed:", state);
});
```

#### `subscribe(path: string, listener: PathListener): Subscription`

Subscribe to changes at a specific path. Only triggered when that path or its children change.

```typescript
const unsubscribe = store.subscribe("user.email", (state, path) => {
  console.log("Email changed:", store.getValue("user.email"));
});
```

#### `setValue(path: string, value: any): void`

Set a field value. Notifies subscribers of the specific path.

```typescript
store.setValue("email", "john@example.com");
store.setValue("profile.firstName", "John");
```

#### `setValues(values: Partial<TValues>): void`

Set multiple values at once.

```typescript
store.setValues({
  username: "johndoe",
  email: "john@example.com",
});
```

#### `setError(path: string, error: string | undefined): void`

Set a field error message.

```typescript
store.setError("email", "Email is required");
store.setError("email", undefined); // Clear error
```

#### `setTouched(path: string, touched: boolean): void`

Set a field's touched state.

```typescript
store.setTouched("email", true);
```

#### `reset(): void`

Reset form to initial values. Clears errors and touched state.

```typescript
store.reset();
```

#### `submit(): Promise<void>`

Submit the form. Validates and calls `onSubmit` if provided.

```typescript
try {
  await store.submit();
  console.log("Form submitted successfully");
} catch (error) {
  console.error("Validation failed");
}
```

#### `validate(): Promise<boolean>`

Validate the entire form. Returns `true` if valid.

```typescript
const isValid = await store.validate();
if (isValid) {
  // Proceed with submission
}
```

#### `validateField(path: string): Promise<void>`

Validate a specific field.

```typescript
await store.validateField("email");
```

#### Helper Methods

```typescript
store.getValue("email");
store.getError("email");
store.getTouched("email");

store.getFieldMeta("email");
// Returns: { value: string, error: string | undefined, touched: boolean }

store.isValid();
store.isDirty();
```

## Usage Patterns

### With Validation

```typescript
const store = new FormStore({
  initialValues: {
    email: "",
    password: "",
  },
  validate: (values) => {
    const errors: Record<string, string> = {};

    if (!values.email) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = "Email is invalid";
    }

    if (!values.password) {
      errors.password = "Password is required";
    } else if (values.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }

    return errors;
  },
  onSubmit: async (values) => {
    await fetch("/api/login", {
      method: "POST",
      body: JSON.stringify(values),
    });
  },
});
```

### Fine-Grained Subscriptions

```typescript
// Only re-render when username changes
store.subscribe("username", (state) => {
  updateUsernameUI(store.getValue("username"));
});

// Listen to entire profile object
store.subscribe("profile", (state) => {
  updateProfileUI(store.getValue("profile"));
});

// Parent paths are notified of child changes
store.subscribe("user", (state) => {
  // Triggered by changes to 'user.email', 'user.name', etc.
});
```

### Array Fields

```typescript
const store = new FormStore({
  initialValues: {
    items: ["", "", ""],
  },
});

store.setValue("items[0]", "First item");
store.setValue("items[1]", "Second item");

store.subscribe("items", (state) => {
  console.log("Items changed:", store.getValue("items"));
});
```

### Nested Objects

```typescript
const store = new FormStore({
  initialValues: {
    user: {
      profile: {
        name: "",
        bio: "",
      },
      settings: {
        notifications: true,
      },
    },
  },
});

store.setValue("user.profile.name", "John Doe");
store.setValue("user.settings.notifications", false);
```

## Path Utilities

The package exports path utilities for advanced use cases:

```typescript
import { getByPath, setByPath, parsePath, matchesPath } from "@antler/core";

parsePath("users[0].name"); // ['users', '0', 'name']

const value = getByPath(obj, "user.email");

const newObj = setByPath(obj, "user.email", "new@example.com");

matchesPath("user", "user.email"); // true
matchesPath("user.email", "user"); // true
matchesPath("user.email", "user.name"); // false
```

## Architecture

### Observer Pattern

The store implements the Observer pattern for efficient state updates:

- Store manages state and notifies subscribers
- Path-based listeners for fine-grained updates
- Immutable state changes
- Smart comparison prevents unnecessary notifications

### Performance

- Path-based subscriptions mean only components subscribed to changed paths are notified
- Shallow cloning ensures only modified branches of the state tree are cloned
- Subscription caching prevents duplicate notifications
- Framework adapters (like `@antler/react`) use this to prevent unnecessary renders

## Integration

This package is designed to be wrapped by framework-specific adapters:

- **@antler/react** - React adapter with `useSyncExternalStore`
- **@antler/vue** (coming soon)
- **@antler/svelte** (coming soon)

## License

MIT

## Links

- [Documentation](https://antler-forms.dev)
- [GitHub](https://github.com/yourusername/antler)
- [Examples](https://antler-forms.dev/examples)
