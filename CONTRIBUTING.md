# Contributing to Antler

Thank you for considering contributing to Antler! We welcome contributions from the community.

## Getting Started

### Prerequisites

- Node.js 18+ or 20+
- pnpm 8+
- Git

### Setup Development Environment

1. Fork the repository on GitHub
2. Clone your fork locally:

   ```bash
   git clone https://github.com/YOUR_USERNAME/antler.git
   cd antler
   ```

3. Install dependencies:

   ```bash
   pnpm install
   ```

4. Build all packages:

   ```bash
   pnpm build
   ```

5. Run tests to ensure everything works:
   ```bash
   pnpm test
   ```

## Development Workflow

### Making Changes

1. Create a new branch for your feature or bugfix:

   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bugfix-name
   ```

2. Make your changes in the appropriate package:
   - `packages/core/` - Framework-agnostic core logic
   - `packages/react/` - React adapter
   - `playground/` - Demo application

3. Write tests for your changes:
   - Core: Add tests in `packages/core/tests/`
   - React: Add tests in `packages/react/tests/`

4. Run tests to ensure they pass:

   ```bash
   pnpm test

   # Or test a specific package
   pnpm test:core
   pnpm test:react
   ```

5. Build to ensure no build errors:

   ```bash
   pnpm build
   ```

6. Check types:
   ```bash
   pnpm lint
   ```

### Code Style

- Use **TypeScript** for all source code
- Follow the existing code style in the project
- Use **kebab-case** for file names (e.g., `use-field.ts`, `form-store.ts`)
- Use **PascalCase** for component names and class names
- Use **camelCase** for function and variable names
- Add JSDoc comments for public APIs
- Keep functions small and focused

### Commit Messages

Follow conventional commit format:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `test`: Adding or updating tests
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `chore`: Maintenance tasks

**Examples:**

```
feat(core): add array field helpers
fix(react): prevent unnecessary re-renders in useField
docs(readme): update installation instructions
test(core): add tests for nested path subscriptions
```

### Testing Guidelines

- **Write tests for all new features**
- **Ensure existing tests pass**
- **Aim for high test coverage** (we maintain 87+ passing tests)
- **Test edge cases** and error conditions
- Use descriptive test names that explain what is being tested

**Test Structure:**

```typescript
describe("Feature Name", () => {
  it("should do something specific", () => {
    // Arrange
    const input = createTestData();

    // Act
    const result = performAction(input);

    // Assert
    expect(result).toBe(expected);
  });
});
```

## Architecture Constraints

### @antler/core

The core package **MUST**:

- ✅ Be framework-agnostic (no React, Vue, or framework imports)
- ✅ Use pure TypeScript
- ✅ Have zero runtime dependencies
- ✅ Maintain immutable state updates
- ✅ Use path-based subscriptions

### @antler/react

The React adapter **MUST**:

- ✅ Use `useSyncExternalStore` for subscriptions
- ✅ Keep the root `<AntlerRoot>` component static (no re-renders on field changes)
- ✅ Ensure fine-grained reactivity (only subscribed components re-render)
- ✅ Follow React best practices and hooks rules

## Pull Request Process

1. **Update tests**: Ensure all tests pass
2. **Update documentation**: Update README files if needed
3. **Create PR**: Push your branch and create a pull request
4. **Describe changes**: Provide a clear description of what changed and why
5. **Link issues**: Reference any related issues (e.g., "Closes #123")
6. **Wait for review**: Maintainers will review your PR
7. **Address feedback**: Make requested changes if needed
8. **Merge**: Once approved, your PR will be merged

### PR Checklist

Before submitting, ensure:

- [ ] All tests pass (`pnpm test`)
- [ ] Build succeeds (`pnpm build`)
- [ ] New tests added for new features
- [ ] Documentation updated if needed
- [ ] Commit messages follow conventions
- [ ] No TypeScript errors (`pnpm lint`)
- [ ] Changes are focused and not too broad

## Package-Specific Guidelines

### Contributing to @antler/core

- Add unit tests in `packages/core/tests/`
- Ensure path utilities are well-tested
- Test subscription behavior thoroughly
- Document all public APIs with JSDoc

### Contributing to @antler/react

- Add integration tests in `packages/react/tests/`
- Test with Testing Library
- Ensure hooks follow React rules
- Test component re-render behavior

### Contributing to Playground

- Add practical examples
- Document usage patterns
- Show best practices
- Keep examples simple and clear

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions or ideas
- Check existing issues before creating new ones

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn and grow

Thank you for contributing to Antler! 🦌
