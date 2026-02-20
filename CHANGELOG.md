# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- YAML configuration file support
- Environment variable file (.env) validation
- Multi-environment config file support
- Config migration tools
- Integration with popular frameworks (NestJS, Fastify)
- Config diff tool for comparing environments
- Auto-documentation generator from schema
- Watch mode for development (hot reload on env changes)
- Config encryption/decryption utilities
- Custom validator functions
- Array and object field types
- URL and email built-in validators

## [1.0.0] - 2025-02-13

### Added
- Initial release of @periodic/zirconium
- Type-safe configuration with full TypeScript inference
- String, number, boolean, and enum field builders
- Required and optional field support
- Default value configuration
- Environment variable mapping with `.from()`
- Secret masking for sensitive values
- Deep immutability with Object.freeze
- Environment scoping with `.onlyIn()` and `.skipIn()`
- Strict mode for detecting undeclared variables
- Custom error export via `onError` callback
- Configuration summary printer
- Schema introspection API
- JSON Schema export (Draft 2020-12)
- Comprehensive validation with error aggregation
- TypeScript support with strict type definitions
- Unit tests with Jest (80%+ coverage)
- ESLint and Prettier configuration
- GitHub Actions CI/CD pipeline

### Features
- **Field Builders**: Fluent API for defining configuration schema
- **Strict Type Coercion**: Prevents `Boolean("false") === true` issues
- **Validation**: Min/max length, regex patterns, value ranges, integer constraints
- **Error Handling**: Aggregated errors with clear messages, fail-fast on startup
- **Security**: Secret masking in logs and JSON output
- **Introspection**: Runtime schema metadata queries
- **Export**: JSON Schema generation for documentation/tooling

### Performance
- Single validation pass at startup
- No runtime overhead after initialization
- Deep freeze prevents accidental mutations
- Zero dependencies

### Documentation
- Complete README with examples
- API reference documentation
- Setup and contribution guidelines
- Quick start guide
- 11 comprehensive usage examples

[Unreleased]: https://github.com/yourusername/periodic-zirconium/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/yourusername/periodic-zirconium/releases/tag/v1.0.0