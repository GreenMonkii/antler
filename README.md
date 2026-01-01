# Antler 🦌

[![CI](https://github.com/YOUR_USERNAME/antler/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/antler/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A headless, framework-agnostic form engine with fine-grained reactivity and performance-first architecture.

## Features

- 🎯 **Headless & Framework-Agnostic** - Core engine is pure TypeScript
- ⚡ **Fine-Grained Subscriptions** - Components only re-render when their specific fields change
- 🔄 **Path-Based Reactivity** - Subscribe to nested paths like `user.profile.email`
- 📦 **Zero Dependencies** - Core package has no external dependencies
- 🎨 **Framework Adapters** - Official React adapter with more coming
- 🔒 **Type-Safe** - Full TypeScript support with type inference
- 🧪 **Well-Tested** - Comprehensive test coverage (87 tests passing)
- 🌳 **Standard Schema** - Compatible with Zod, Valibot, and other validators

## Packages

This monorepo contains:

- **[@antler/core](./packages/core)** - Framework-agnostic form state engine
- **[@antler/react](./packages/react)** - React adapter using `useSyncExternalStore`
- **[playground](./playground)** - Demo application with examples

## Quick Start

### Installation

```bash
# Core package (framework-agnostic)
pnpm add @antler/core

# React adapter
pnpm add @antler/react
```

### Basic Usage (React)

```tsx
import { AntlerRoot, useField } from "@antler/react";

function LoginForm() {
  const email = useField("email");
  const password = useField("password");

  return (
    <form>
      <input
        type="email"
        value={email.field.value}
        onChange={(e) => email.helpers.setValue(e.target.value)}
      />
      {email.field.error && <span>{email.field.error}</span>}

      <input
        type="password"
        value={password.field.value}
        onChange={(e) => password.helpers.setValue(e.target.value)}
      />

      <button type="submit">Login</button>
    </form>
  );
}

function App() {
  return (
    <AntlerRoot
      config={{
        initialValues: { email: "", password: "" },
        validate: (values) => {
          const errors = {};
          if (!values.email) errors.email = "Required";
          if (!values.password) errors.password = "Required";
          return errors;
        },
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

### Performance

- ✅ Root component never re-renders on field changes
- ✅ Only components subscribed to changed paths update
- ✅ Efficient path matching and subscription management
- ✅ Shallow equality checks prevent unnecessary updates

## Development

### Prerequisites

- Node.js 18+ or 20+
- pnpm 8+

### Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/antler.git
cd antler

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test

# Run tests for specific package
pnpm test:core
pnpm test:react

# Start development mode (watch mode + playground)
pnpm dev
```

### Project Structure

```
antler/
├── packages/
│   ├── core/           # Framework-agnostic form engine
│   │   ├── src/
│   │   │   ├── store/     # Form store implementation
│   │   │   └── utils/     # Path utilities and subscriptions
│   │   └── tests/         # Core tests (76 tests)
│   │
│   └── react/          # React adapter
│       ├── src/
│       │   ├── components/  # Field component
│       │   ├── hooks/       # useField, useForm hooks
│       │   └── context/     # AntlerRoot provider
│       └── tests/           # React integration tests (11 tests)
│
├── playground/         # Demo application
└── .github/
    └── workflows/      # CI/CD workflows
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm --filter @antler/core test -- --watch

# Run with coverage
pnpm test -- --coverage
```

## Roadmap

- [x] Core form store with path-based subscriptions
- [x] React adapter with `useSyncExternalStore`
- [x] Comprehensive test suite (87 tests)
- [x] CI/CD pipeline
- [ ] Standard Schema adapter (Zod, Valibot)
- [ ] Demo playground application
- [ ] Array field helpers
- [ ] Field-level validation
- [ ] Vue adapter
- [ ] Svelte adapter
- [ ] Performance benchmarks
- [ ] Documentation site

## Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md) first.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`pnpm test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## License

MIT © [Your Name]

## Acknowledgments

- Inspired by Formik, React Hook Form, and other form libraries
- Built with TypeScript, React, and Vitest
- Powered by pnpm workspaces
