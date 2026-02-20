# 🤝 Contributing to @periodic/zirconium

Thank you for considering contributing to @periodic/zirconium! We appreciate your help in making this project better.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Guidelines](#development-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)
- [Code Style](#code-style)
- [Testing](#testing)
- [Documentation](#documentation)

---

## 📜 Code of Conduct

This project adheres to a code of conduct that all contributors are expected to follow:

- **Be respectful**: Treat everyone with respect and kindness
- **Be collaborative**: Work together to solve problems
- **Be inclusive**: Welcome contributors of all backgrounds and skill levels
- **Be constructive**: Provide helpful feedback and suggestions
- **Be professional**: Keep discussions focused and productive

---

## 🚀 Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Set up your development environment** (see [SETUP.md](SETUP.md))
4. **Create a branch** for your changes
5. **Make your changes** and write tests
6. **Submit a pull request**

For detailed setup instructions, see [SETUP.md](SETUP.md).

---

## 💡 How to Contribute

There are many ways to contribute to @periodic/zirconium:

### 🐛 Report Bugs
Found a bug? [Open an issue](https://github.com/yourusername/periodic-zirconium/issues/new) with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Your environment (Node version, OS, etc.)
- Code samples if applicable

### ✨ Suggest Features
Have an idea? [Open an issue](https://github.com/yourusername/periodic-zirconium/issues/new) with:
- Clear description of the feature
- Use case and benefits
- Example API design (if applicable)
- Any alternatives you've considered

### 📝 Improve Documentation
- Fix typos or unclear explanations
- Add examples or tutorials
- Improve API documentation
- Translate documentation

### 🔧 Submit Code
- Fix bugs
- Implement new features
- Improve performance
- Refactor code
- Add tests

---

## 🛠️ Development Guidelines

### Branch Naming

Use descriptive branch names with prefixes:

```bash
feature/add-array-field-type
fix/boolean-parsing-edge-case
docs/update-quickstart-guide
refactor/simplify-validator
test/add-enum-coverage
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat: add array field type support
fix: resolve boolean parsing for edge cases
docs: update README with new examples
refactor: simplify validation logic
test: add comprehensive enum tests
chore: update dependencies
```

**Format:**
```
<type>: <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `refactor`: Code refactoring
- `test`: Tests
- `chore`: Build/tooling
- `perf`: Performance improvement
- `style`: Code style changes

### Code Quality

Before submitting a PR, ensure:

```bash
npm run lint          # ✅ No linting errors
npm run typecheck     # ✅ No type errors
npm test              # ✅ All tests pass
npm run build         # ✅ Builds successfully
```

---

## 🔄 Pull Request Process

### 1. Before Opening a PR

- [ ] Create an issue first (for non-trivial changes)
- [ ] Fork and clone the repository
- [ ] Create a feature branch
- [ ] Make your changes with clear commits
- [ ] Add/update tests
- [ ] Update documentation
- [ ] Run all checks locally

### 2. Opening a PR

Use this template:

```markdown
## Description
Brief description of changes

## Motivation and Context
Why is this change needed? What problem does it solve?

## Type of Change
- [ ] Bug fix (non-breaking change)
- [ ] New feature (non-breaking change)
- [ ] Breaking change (fix or feature that breaks existing functionality)
- [ ] Documentation update

## Testing
- [ ] Added new tests
- [ ] Updated existing tests
- [ ] All tests pass locally

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added/updated
- [ ] CHANGELOG.md updated (for notable changes)

## Related Issues
Fixes #123
Related to #456
```

### 3. PR Review Process

1. **Automated checks** run (CI/CD)
2. **Maintainer reviews** code
3. **Feedback addressed** by contributor
4. **Approval** from maintainer
5. **Merge** to main branch

### 4. After Merge

- Your changes are included in the next release
- You're added to the contributors list 🎉

---

## 🐛 Reporting Bugs

### Before Reporting

1. **Search existing issues** - Your bug may already be reported
2. **Update to latest version** - Bug may be fixed
3. **Reproduce the bug** - Ensure it's consistent

### Bug Report Template

```markdown
**Description**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Create config with...
2. Set environment variable...
3. See error

**Expected Behavior**
What you expected to happen

**Actual Behavior**
What actually happened

**Code Sample**
typescript
const config = createConfig({
  // Your schema here
});


**Environment**
- Node version: v18.0.0
- npm version: 8.0.0
- OS: macOS 13.0
- @periodic/zirconium version: 1.0.0

**Additional Context**
Any other relevant information
```

---

## ✨ Suggesting Features

### Before Suggesting

1. **Search existing issues** - Feature may already be requested
2. **Check roadmap** - May already be planned
3. **Consider scope** - Does it fit the project goals?

### Feature Request Template

```markdown
**Feature Description**
Clear description of the proposed feature

**Use Case**
Why is this feature needed? What problem does it solve?

**Proposed API**
typescript
// Example of how you'd like to use this feature
const config = createConfig({
  array: arrayType(string()).min(1).max(10),
});


**Alternatives Considered**
What other approaches have you thought about?

**Additional Context**
Any other relevant information
```

---

## 🎨 Code Style

We use automated tools to enforce code style:

### TypeScript
- Use strict TypeScript (`strict: true`)
- Avoid `any` types - use `unknown` or proper types
- Prefer `interface` over `type` for object shapes
- Use type inference where possible

### Naming Conventions
- **PascalCase**: Classes, interfaces, types
- **camelCase**: Functions, variables, methods
- **UPPER_SNAKE_CASE**: Constants
- **kebab-case**: File names

### Code Organization
- Keep files focused and under 300 lines
- Extract complex logic into separate functions
- Use meaningful variable names
- Add JSDoc comments for public APIs

### Example

```typescript
/**
 * Parse a string value to a number with strict validation
 * @param raw - Raw string value from environment variable
 * @returns Parsed number
 * @throws Error if value is not a valid number
 */
export function parseNumber(raw: string): number {
  const trimmed = raw.trim();
  
  if (!/^[-+]?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error("must be a valid number");
  }

  const parsed = Number(trimmed);
  
  if (!Number.isFinite(parsed)) {
    throw new Error("must be a valid number");
  }

  return parsed;
}
```

---

## 🧪 Testing

### Writing Tests

- **Test new features**: All new code should have tests
- **Test edge cases**: Not just happy paths
- **Test error conditions**: Ensure errors are handled correctly
- **Use descriptive names**: Test names should explain what they test

### Test Structure

```typescript
describe("Feature Name", () => {
  // Setup
  beforeEach(() => {
    // Reset state
  });

  it("should handle normal case", () => {
    // Arrange
    const input = "value";
    
    // Act
    const result = functionToTest(input);
    
    // Assert
    expect(result).toBe(expected);
  });

  it("should handle edge case", () => {
    // Test edge case
  });

  it("should throw on invalid input", () => {
    expect(() => functionToTest("invalid")).toThrow();
  });
});
```

### Coverage Requirements

- **Minimum**: 80% coverage for all metrics
- **Target**: 90%+ coverage
- Check coverage: `npm run test:coverage`

---

## 📚 Documentation

### What to Document

- **Public APIs**: All exported functions, classes, types
- **Complex logic**: Non-obvious implementation details
- **Examples**: Show how to use new features
- **Breaking changes**: Clearly mark and explain

### Documentation Style

```typescript
/**
 * Create a validated configuration from schema
 * 
 * @template T - Schema definition type
 * @param schema - Configuration schema definition
 * @param options - Configuration options
 * @returns Validated and frozen configuration object
 * @throws Exits process with code 1 if validation fails
 * 
 * @example
 * const config = createConfig({
 *   port: number().default(3000),
 *   apiKey: string().required(),
 * }, {
 *   strict: true,
 *   printSummary: true,
 * });
 */
export function createConfig<T extends SchemaDefinition>(
  schema: T,
  options: CreateConfigOptions = {}
): InferConfigType<T> {
  // Implementation
}
```

### Update These Files

When making changes, update relevant documentation:

- `README.md` - Main documentation
- `QUICKSTART.md` - Quick start guide
- `CHANGELOG.md` - Notable changes
- `examples/usage.ts` - Usage examples
- JSDoc comments in code

---

## ❓ Questions?

- **GitHub Discussions**: Ask questions or discuss ideas
- **GitHub Issues**: Report bugs or request features
- **Email**: contact@example.com (for sensitive matters)

---

## 🙏 Recognition

All contributors are recognized in:
- GitHub contributors page
- Release notes
- Project README

Thank you for contributing! 🎉

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.