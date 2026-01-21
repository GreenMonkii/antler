# Antler

A headless, framework-agnostic form engine with fine-grained reactivity and performance-first architecture.

## [PRE-RELEASE] Not Yet Published

Antler is currently in active development and has not been published to npm yet. This is a preview of the upcoming library.

## Features

- [*] Headless & Framework-Agnostic - Core engine is pure TypeScript
- [*] Fine-Grained Subscriptions - Components only re-render when their specific fields change
- [*] Path-Based Reactivity - Subscribe to nested paths like `user.profile.email`
- [*] Zero Dependencies - Core package has no external dependencies
- [*] Framework Adapters - Official React adapter with more coming
- [*] Type-Safe - Full TypeScript support with type inference
- [*] Well-Tested - Comprehensive test coverage (286 tests passing)
- [*] Standard Schema - Compatible with Zod, Valibot, and other validators
- [*] Error Handling - Graceful error recovery with structured logging
- [*] Dynamic Forms - Support for dynamic field registration without memory leaks
- [*] Validation Control - Field-level and form-level validation with async support
- [*] Error Clearing - Automatic error clearing on change or submit

## Packages

This monorepo contains:

- **[@antler/core](./packages/core)** - Framework-agnostic form state engine
- **[@antler/react](./packages/react)** - React adapter using `useSyncExternalStore`
- **[playground](./playground)** - Demo application with examples

## Quick Start

### Installation

Antler is not yet published to npm. To use it locally:

```bash
# Clone the repository
git clone https://github.com/GreenMonkii/antler.git
cd antler

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Or use the link command to reinstall/rebuild fresh
pnpm link
```

### Basic Usage (React)

```tsx
import { AntlerRoot, useField } from "@antler/react";

function LoginForm() {
  const { submit } = useForm();
  const email = useField("email");
  const password = useField("password");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submit();
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        {...email.inputProps}
      />
      {email.field.error && email.field.touched && (
        <span>{email.field.error}</span>
      )}

      <input
        type="password"
        {...password.inputProps}
      />
      {password.field.error && password.field.touched && (
        <span>{password.field.error}</span>
      )}

      <button type="submit">Login</button>
    </form>
  );
}

function App() {
  return (
    <AntlerRoot
      config={{
        initialValues: { email: "", password: "" },
        fieldValidators: {
          email: {
            validate: (value) => !value ? "Email required" : undefined,
            validateOnChange: true,
            clearErrorOnChange: true,
          },
          password: {
            validate: (value) => !value ? "Password required" : undefined,
            validateOnChange: true,
            clearErrorOnChange: true,
          },
        },
        clearErrorsOnSubmit: true,
        onSubmit: async (values) => {
          console.log("Submitted:", values);
        },
      }}
    >
      <LoginForm />
    </AntlerRoot>
  );
}
```

## Architecture

### Core Principles

1. **Immutable State** - All state updates create new references
2. **Path-Based Subscriptions** - Subscribe to specific paths like `"user.email"` or `"todos[0].title"`
3. **Fine-Grained Reactivity** - Only components subscribed to changed paths re-render
4. **Framework Agnostic Core** - Pure TypeScript with no framework dependencies
5. **Error Recovery** - Graceful handling of validation errors with structured logging
6. **Dynamic Forms** - Support for dynamically registered fields without memory leaks

### Performance

- [*] Root component never re-renders on field changes
- [*] Only components subscribed to changed paths update
- [*] Efficient path matching and subscription management
- [*] Shallow equality checks prevent unnecessary updates
- [*] No memory leaks with dynamic field registration

## Development

### Prerequisites

- Node.js 18+ or 20+
- pnpm 8+

### Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/antler.git
cd antler

# Install dependencies and link workspace
pnpm link

# Run tests
pnpm test

# Run tests for specific package
pnpm test:core
pnpm test:react

# Start development mode (watch mode + playground)
pnpm dev

# Run playground only
pnpm dev:playground
```

### Project Structure

```
antler/
├── packages/
│   ├── core/           # Framework-agnostic form engine
│   │   ├── src/
│   │   │   ├── store/     # Form store implementation
│   │   │   └── utils/     # Path utilities, subscriptions, logger
│   │   └── tests/         # Core tests (286 tests)
│   │
│   └── react/          # React adapter
│       ├── src/
│       │   ├── components/  # Field components
│       │   ├── hooks/       # useField, useForm hooks
│       │   └── context/     # AntlerRoot provider
│       └── tests/           # React integration tests
│
├── playground/         # Demo application with examples
└── scripts/
    └── link.sh         # Setup and linking script
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm --filter @antler/core test -- --watch

# Run with coverage
pnpm test -- --coverage

# Run specific test file
pnpm --filter @antler/core test -- error-clearing.test.ts
```

## Features & Status

### Completed [*]

- Core form store with path-based subscriptions
- React adapter with `useSyncExternalStore`
- Comprehensive test suite (286 tests)
- Field-level validation with debouncing
- Async validation support
- Array field helpers (push, remove, insert, move, swap)
- Conditional fields (visibleWhen, requiredWhen)
- Computed fields with automatic updates
- Form-level error management
- Error recovery with graceful failure handling
- Memory leak prevention in dynamic forms
- Structured logging with Logger utility
- Error clearing on change (clearErrorOnChange)
- Error clearing on submit (clearErrorsOnSubmit)
- Touched metadata tracking
- Dirty state detection
- Built-in field components (TextField, SelectField, etc.)

### In Progress [~]

- Performance benchmarking vs other form libraries
- Additional validator adapters (Valibot, Joi, Yup)
- Advanced form examples (multi-step, composition patterns)
- Documentation site

### Planned [-]

- Vue adapter
- Svelte adapter
- Undo/Redo support
- DevTools integration
- Accessibility audit and improvements
- Internationalization (i18n) support

## Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md) first.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`pnpm test`)
5. Verify no TypeScript errors (`pnpm typecheck`)
6. Run linter (`pnpm lint`)
7. Commit your changes (`git commit -m 'Add amazing feature'`)
8. Push to the branch (`git push origin feature/amazing-feature`)
9. Open a Pull Request

## License

MIT

## Acknowledgments

- Inspired by Formik, React Hook Form, and other form libraries
- Built with TypeScript, React, and Vitest
- Powered by pnpm workspaces
