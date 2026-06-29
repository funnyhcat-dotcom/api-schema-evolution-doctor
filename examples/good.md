# API schema evolution and compatibility

The API follows a backward compatible schema evolution policy. Clients should be forward compatible by ignoring unknown fields and unknown enum values.

## Additive non-breaking changes

The following are safe additive changes:

- adding a new optional field
- adding a new endpoint
- adding a new enum value
- adding new response headers
- adding webhook event fields

## Breaking changes

Breaking changes require a new major API version or a migration window. Examples include removing a field, renaming a field, changing a field type, making an optional field required, or changing enum semantics.

## Unknown fields and enum expansion

Clients must ignore unknown fields. Use a default case in switch statements for enum/status values. New enum values can appear without a major version.

Before:

```json
{ "id": "cus_123", "status": "active" }
```

After adding an optional field:

```json
{ "id": "cus_123", "status": "active", "preferred_locale": "en-US" }
```

## Field deprecation and removal

Deprecated fields are marked in OpenAPI and release notes. We send a `Deprecation` notice and `Sunset` timeline before removal. Minimum notice period is 180 days.

## Versioning and migration

API versioning is date-based through the `API-Version` header. Breaking changes use a new version. Migration guides include before/after examples and a deadline. Unsupported versions return `410` with an invalid version error.

## Changelog and generated clients

All schema changes appear in the changelog and release notes. SDK and generated client releases are published from the OpenAPI schema; codegen users should regenerate clients after new minor releases.

## Testing

Use contract tests, sandbox fixtures, mock server responses, and schema validation in CI. Event and webhook payload versioning follows the same compatibility rules.
