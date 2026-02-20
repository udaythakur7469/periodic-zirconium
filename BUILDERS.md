# 🧱 Field Builder Reference

Complete reference for all field builders in **@periodic/zirconium**.

---

## Overview

Field builders are the primitives you use to define your configuration schema. Each builder is chainable, stores metadata declaratively, and performs no validation until `createConfig()` is called.

```typescript
import { string, number, boolean, enumType } from '@periodic/zirconium';
```

Every builder supports a shared set of **base methods** in addition to its own type-specific methods.

---

## Base Methods

These methods are available on **all** field builders.

### `.required()`

Mark a field as required. If the environment variable is missing and no default is set, `createConfig` will throw with a clear error message.

```typescript
string().required()
number().required()
```

> Fields without `.required()` are optional. If absent and no default is set, the resolved value will be `undefined`.

---

### `.default(value)`

Provide a fallback value when the environment variable is not set.

```typescript
number().default(3000)
string().default('0.0.0.0')
boolean().default(false)
enumType(['development', 'production']).default('development')
```

> `.default()` and `.required()` are mutually exclusive. A required field with a default will always resolve to the default — prefer `.required()` alone when the variable must be explicitly set in the environment.

---

### `.secret()`

Mark a field as sensitive. Secret values are masked in JSON output and when the config summary is printed at startup.

```typescript
string().secret().required()
```

**Output:**
```json
{ "jwtSecret": "************" }
```

> Masking applies to `JSON.stringify`, `printSummary`, and any output from `getSchemaMetadata`. The actual resolved value in your config object is unmasked and usable normally in code.

---

### `.from("ENV_VAR")`

Override the environment variable name Zirconium reads from. By default, Zirconium derives the env var name from the field's key path (e.g. `database.url` → `DATABASE_URL`).

```typescript
string().from('DATABASE_URL').required()
number().from('PORT').default(3000)
```

> Useful when your env var naming convention doesn't match your schema structure, or when multiple fields need to read from the same variable.

---

### `.onlyIn(...envs)`

Only validate and resolve this field in the specified environments. In all other environments, the field is skipped entirely — even if `.required()` is set.

```typescript
string().required().onlyIn('production')
string().required().onlyIn('production', 'staging')
```

> The active environment is determined by `NODE_ENV`, or the `env` option passed to `createConfig`.

---

### `.skipIn(...envs)`

Skip validation and resolution of this field in the specified environments. The inverse of `.onlyIn()`.

```typescript
string().skipIn('test')
boolean().default(true).skipIn('production')
```

> Useful for fields that are irrelevant in certain environments, such as analytics keys in test or verbose flags in production.

---

## `string()`

Validates that the environment variable is a non-empty string.

```typescript
import { string } from '@periodic/zirconium';

string()
  .min(5)
  .max(100)
  .regex(/^[a-z]+$/)
  .required()
```

### `.min(n)`

Enforce a minimum string length.

```typescript
string().min(32).required()
// Error: auth.jwtSecret must be at least 32 characters
```

---

### `.max(n)`

Enforce a maximum string length.

```typescript
string().max(255).required()
// Error: database.url must be at most 255 characters
```

---

### `.regex(pattern)`

Enforce a pattern using a regular expression.

```typescript
string().regex(/^https?:\/\//).required()
// Error: server.baseUrl must match pattern /^https?:\/\//
```

---

## `number()`

Validates that the environment variable is a parseable number. Uses strict coercion — empty strings, whitespace, and non-numeric values all throw errors.

```typescript
import { number } from '@periodic/zirconium';

number()
  .int()
  .min(1)
  .max(65535)
  .default(3000)
```

### `.int()`

Enforce that the number is an integer (no decimal component).

```typescript
number().int().min(1).max(65535).default(3000)
// Error: server.port must be an integer
```

---

### `.min(n)`

Enforce a minimum numeric value.

```typescript
number().int().min(0).default(2)
// Error: database.poolMin must be at least 0
```

---

### `.max(n)`

Enforce a maximum numeric value.

```typescript
number().int().max(50).default(10)
// Error: database.poolMax must be at most 50
```

---

### Strict Coercion Behaviour

Zirconium uses a strict number parser to prevent silent misparses:

```typescript
"42"    → 42      ✅
"3.14"  → 3.14    ✅
"abc"   → Error   ❌
""      → Error   ❌
"  "    → Error   ❌

// Compare with JavaScript's Number()
Number("")   === 0  // 😱
Number("  ") === 0  // 😱
```

---

## `boolean()`

Validates that the environment variable is an explicit boolean string. Uses strict coercion — only `"true"`, `"false"`, `"1"`, and `"0"` are accepted.

```typescript
import { boolean } from '@periodic/zirconium';

boolean().default(false)
boolean().required().onlyIn('development')
```

### Accepted Values

| Input | Resolved Value |
|-------|---------------|
| `"true"` | `true` |
| `"1"` | `true` |
| `"false"` | `false` |
| `"0"` | `false` |
| anything else | Error ❌ |

### Strict Coercion Behaviour

```typescript
"true"  → true    ✅
"1"     → true    ✅
"false" → false   ✅
"0"     → false   ✅
"yes"   → Error   ❌
"no"    → Error   ❌
""      → Error   ❌

// Compare with JavaScript's Boolean()
Boolean("false") === true  // 😱
```

---

## `enumType(values)`

Validates that the environment variable is one of a fixed set of allowed string values.

```typescript
import { enumType } from '@periodic/zirconium';

enumType(['development', 'production', 'test']).default('development')
enumType(['debug', 'info', 'warn', 'error']).required()
```

**Error message:**
```
server.env must be one of: development, production, test
```

> Values are compared with strict equality. Casing matters — `"Production"` will not match `"production"`.

---

## Combining Methods

Builders are fully chainable. Order does not matter for most methods, but `.required()` and `.default()` should not be combined — see the note in [`.default()`](#defaultvalue).

```typescript
// A production-only secret with a minimum length
string()
  .min(32)
  .secret()
  .required()
  .onlyIn('production')

// An optional integer with bounds, read from a custom env var
number()
  .int()
  .min(1)
  .max(50)
  .from('DB_POOL_SIZE')
  .default(10)

// A feature flag skipped in test environments
boolean()
  .default(true)
  .skipIn('test')

// A log level enum with a safe default
enumType(['debug', 'info', 'warn', 'error'])
  .from('LOG_LEVEL')
  .default('info')
```

---

## Summary Table

| Method | `string` | `number` | `boolean` | `enumType` |
|--------|:--------:|:--------:|:---------:|:----------:|
| `.required()` | ✅ | ✅ | ✅ | ✅ |
| `.default(v)` | ✅ | ✅ | ✅ | ✅ |
| `.secret()` | ✅ | ✅ | ✅ | ✅ |
| `.from("VAR")` | ✅ | ✅ | ✅ | ✅ |
| `.onlyIn(...)` | ✅ | ✅ | ✅ | ✅ |
| `.skipIn(...)` | ✅ | ✅ | ✅ | ✅ |
| `.min(n)` | ✅ | ✅ | — | — |
| `.max(n)` | ✅ | ✅ | — | — |
| `.int()` | — | ✅ | — | — |
| `.regex(p)` | ✅ | — | — | — |

---

## Source Files

Each builder lives in its own file under `src/builders/`:

| Builder | Source file |
|---------|------------|
| `string()` | `src/builders/string.ts` |
| `number()` | `src/builders/number.ts` |
| `boolean()` | `src/builders/boolean.ts` |
| `enumType()` | `src/builders/enum.ts` |

All builders are re-exported from `src/builders/index.ts` and exposed publicly via `src/index.ts`. Strict coercion logic for `number()` and `boolean()` lives in `src/core/parsers.ts`.

---

## Related

- [Quick Start Guide](QUICKSTART.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [@periodic/zirconium on npm](https://www.npmjs.com/package/@periodic/zirconium)