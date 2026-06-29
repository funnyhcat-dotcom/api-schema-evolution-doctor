#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditSchemaEvolutionDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`api-schema-evolution-doctor

Usage:
  api-schema-evolution-doctor <file.md|openapi.yaml> [--min-score 80] [--json] [--expect-fail]

Checks API schema evolution docs for compatibility clarity:
  - additive vs breaking changes, unknown fields, enum expansion, field deprecation
  - versioning policy, migration windows, changelog, SDK/OpenAPI behavior

Examples:
  api-schema-evolution-doctor docs/compatibility.md
  api-schema-evolution-doctor openapi.yaml --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: api-schema-evolution-doctor <file.md|openapi.yaml>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditSchemaEvolutionDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
