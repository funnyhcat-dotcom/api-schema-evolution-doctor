import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditSchemaEvolutionDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good schema evolution docs score highly', () => {
  const report = auditSchemaEvolutionDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.equal(report.score, 100);
});

test('bad docs fail with recommendations', () => {
  const report = auditSchemaEvolutionDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 20);
  assert.ok(report.recommendations.some(r => r.includes('backward/forward')));
});

test('warnings catch schema evolution rough edges', () => {
  const report = auditSchemaEvolutionDocs('Schema field enum deprecated removal without timeline.', { minScore: 1 });
  assert.ok(report.warnings.length >= 2);
});

test('formats readable report', () => {
  assert.match(formatReport(auditSchemaEvolutionDocs(bad)), /api-schema-evolution-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['docs.md', '--min-score', '90', '--json']), { file: 'docs.md', minScore: 90, json: true, help: false, expectFail: false });
});
