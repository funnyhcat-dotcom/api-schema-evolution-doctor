# api-schema-evolution-doctor

A zero-dependency CLI that audits API schema evolution and compatibility documentation.

It catches gaps around additive changes, breaking changes, unknown fields, enum expansion, field deprecation, API versioning, migration windows, changelogs, SDK/OpenAPI generated clients, examples, contract tests, webhook/event schema evolution, and unsupported-version errors.

## Quickstart

```bash
npx api-schema-evolution-doctor docs/compatibility.md
```

## Usage

```text
api-schema-evolution-doctor <file.md|openapi.yaml> [--min-score 80] [--json] [--expect-fail]
```

## Checks

- compatibility policy
- additive/non-breaking changes
- breaking changes
- unknown field handling
- enum expansion
- field deprecation/removal
- versioning strategy
- migration window/timeline
- changelog/release notes
- SDK/OpenAPI generated clients
- before/after examples
- contract tests/sandbox
- webhook/event schema evolution
- unsupported-version errors

## CI usage

```yaml
- name: Audit schema evolution docs
  run: npx api-schema-evolution-doctor docs/compatibility.md --min-score 85
```

## Examples

```bash
node bin/api-schema-evolution-doctor.js examples/good.md --min-score 90
node bin/api-schema-evolution-doctor.js examples/bad.md --min-score 90 --expect-fail
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## Development

```bash
npm test
npm run check
```

## License

MIT
