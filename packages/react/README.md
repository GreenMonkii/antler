# @antler/react

React adapter for Antler form state management.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Overview

`@antler/react` is a React adapter for `@antler/core` that provides:

- Zero re-renders for the root form component
- Fine-grained subscriptions using `useSyncExternalStore`
- Support for both controlled and uncontrolled inputs
- Type-safe hooks and components
- Render prop pattern for maximum flexibility

## Installation

```bash
pnpm add @antler/react @antler/core
# or
npm install @antler/react @antler/core
# or
yarn add @antler/react @antler/core
```

## Quick Start

```tsx
import { AntlerRoot, useField, useForm } from "@antler/react";

function LoginForm() {
  const { submit } = useForm();
  const email = useField("email");
  const password = useField("password");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <input
        value={email.field.value}
        onChange={(e) => email.helpers.setValue(e.target.value)}
        onBlur={() => email.helpers.setTouched(true)}
      />
      {email.field.touched && email.field.error && <span>{email.field.error}</span>}

      <input
        type="password"
        value={password.field.value}
        onChange={(e) => password.helpers.setValue(e.target.value)}
        onBlur={() => password.helpers.setTouched(true)}
      />
      {password.field.touched && password.field.error && <span>{password.field.error}</span>}

      <button type="submit">Login</button>
    </form>
  );
}

function App() {
  return (
    <AntlerRoot
      config={{
        initialValues: {
          email: "",
          password: "",
        },
        validate: (values) => {
          const errors = {};
          if (!values.email) {
            errors.email = "Email is required";
          }
          if (!values.password) {
            errors.password = "Password is required";
          }
          return errors;
        },
        onSubmit: async (values) => {
          await fetch("/api/login", {
            method: "POST",
            body: JSON.stringify(values),
          });
        },
      }}
    >
      <LoginForm />
    </AntlerRoot>
  );
}
```

## API Reference

### Components

#### `<AntlerRoot>`

Creates a form store and provides it to child components via context.

```tsx
interface AntlerRootProps<TValues> {
  config: FormStoreConfig<TValues>;
  children: ReactNode;
}
```

**Props:**

- `config` - Form store configuration (see `@antler/core` for details)
- `children` - React children

**Example:**

```tsx
<AntlerRoot
  config={{
    initialValues: { username: "" },
    onSubmit: async (values) => console.log(values),
  }}
>
  <MyForm />
</AntlerRoot>
```

#### `<Field>`

Render prop component that provides field state and helpers.

```tsx
interface FieldProps<TValue> {
  name: string;
  children: (props: FieldRenderProps<TValue>) => ReactNode;
}
```

**Props:**

- `name` - Field path (e.g., "email" or "user.profile.name")
- `children` - Render function

**Example:**

```tsx
<Field name="email">
  {({ field, helpers, inputProps }) => <input {...inputProps} placeholder="Email" />}
</Field>
```

### Hooks

#### `useField(name)`

Subscribe to a specific field's state. Only re-renders when that field changes.

```tsx
function useField<TValue>(name: string): UseFieldReturn<TValue>;

interface UseFieldReturn<TValue> {
  field: FieldState<TValue>;
  helpers: FieldHelpers;
}

interface FieldState<TValue> {
  value: TValue;
  error: string | undefined;
  touched: boolean;
}

interface FieldHelpers {
  setValue: (value: any) => void;
  setError: (error: string | undefined) => void;
  setTouched: (touched: boolean) => void;
}
```

**Example:**

```tsx
function EmailField() {
  const { field, helpers } = useField("email");

  return (
    <div>
      <input
        value={field.value}
        onChange={(e) => helpers.setValue(e.target.value)}
        onBlur={() => helpers.setTouched(true)}
      />
      {field.touched && field.error && <span>{field.error}</span>}
    </div>
  );
}
```

#### `useForm()`

Access the form store and form-level methods.

```tsx
function useForm<TValues>(): UseFormReturn<TValues>;

interface UseFormReturn<TValues> {
  store: FormStore<TValues>;
  submit: () => Promise<void>;
  reset: () => void;
  validate: () => Promise<boolean>;
  isValid: () => boolean;
  isDirty: () => boolean;
}
```

**Example:**

```tsx
function FormActions() {
  const { submit, reset, isDirty } = useForm();

  return (
    <div>
      <button onClick={submit}>Submit</button>
      <button onClick={reset} disabled={!isDirty()}>
        Reset
      </button>
    </div>
  );
}
```

## Usage Patterns

### Controlled Inputs

```tsx
function ControlledInput() {
  const { field, helpers } = useField("username");

  return (
    <input
      value={field.value}
      onChange={(e) => helpers.setValue(e.target.value)}
      onBlur={() => helpers.setTouched(true)}
    />
  );
}
```

### Uncontrolled Inputs with Ref

```tsx
function UncontrolledInput() {
  const { field, helpers } = useField("username");

  return (
    <Field name="username">
      {({ ref }) => <input ref={ref} onChange={(e) => helpers.setValue(e.target.value)} />}
    </Field>
  );
}
```

### With UI Libraries

```tsx
import { TextField } from "@mui/material";

function MaterialTextField() {
  const { field, helpers } = useField("email");

  return (
    <TextField
      value={field.value}
      onChange={(e) => helpers.setValue(e.target.value)}
      onBlur={() => helpers.setTouched(true)}
      error={field.touched && !!field.error}
      helperText={field.touched && field.error}
    />
  );
}
```

### Nested Fields

```tsx
function UserProfile() {
  const firstName = useField("user.profile.firstName");
  const lastName = useField("user.profile.lastName");

  return (
    <div>
      <input {...firstName.field} />
      <input {...lastName.field} />
    </div>
  );
}
```

### Array Fields

```tsx
function TodoList() {
  const { store } = useForm();

  return (
    <div>
      {store.getValue("todos").map((_, index) => (
        <Field name={`todos[${index}]`} key={index}>
          {({ field, helpers }) => (
            <input value={field.value} onChange={(e) => helpers.setValue(e.target.value)} />
          )}
        </Field>
      ))}
    </div>
  );
}
```

### Form Submission

```tsx
function MyForm() {
  const { submit, isValid } = useForm();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isValid()) {
      await submit();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <button type="submit">Submit</button>
    </form>
  );
}
```

## Performance

### Zero Root Re-renders

The `<AntlerRoot>` component never re-renders after the initial mount. All state updates are handled through subscriptions.

```tsx
<AntlerRoot config={config}>
  {/* This component never re-renders */}
  <MyForm />
</AntlerRoot>
```

### Fine-Grained Subscriptions

Each `useField` hook only subscribes to its specific field path. Changes to other fields won't trigger re-renders.

```tsx
function EmailField() {
  // Only re-renders when "email" changes
  const { field } = useField("email");
  return <input value={field.value} />;
}

function PasswordField() {
  // Only re-renders when "password" changes
  const { field } = useField("password");
  return <input value={field.value} />;
}
```

## TypeScript

Full type inference is supported:

```tsx
interface LoginValues {
  email: string;
  password: string;
}

<AntlerRoot<LoginValues>
  config={{
    initialValues: {
      email: "",
      password: "",
    },
  }}
>
  <MyForm />
</AntlerRoot>;

// Type-safe field access
function MyForm() {
  const email = useField<string>("email");
  // email.field.value is inferred as string
}
```

## License

MIT
