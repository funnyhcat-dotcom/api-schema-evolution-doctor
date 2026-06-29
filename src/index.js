const CHECKS = [
  { id: 'compat-policy', points: 10, message: 'Explains compatibility policy.', test: t => /(compatibility|backward compatible|forward compatible|schema evolution|contract)/i.test(t) },
  { id: 'additive-changes', points: 9, message: 'Defines additive/non-breaking changes.', test: t => /(additive|non-breaking|new optional field|new endpoint|new enum value|safe change)/i.test(t) },
  { id: 'breaking-changes', points: 10, message: 'Defines breaking changes.', test: t => /(breaking change|remove field|required field|rename|type change|incompatible|major version)/i.test(t) },
  { id: 'unknown-fields', points: 8, message: 'Tells clients how to handle unknown fields.', test: t => /(unknown field|ignore unknown|additionalProperties|forward compatible|must ignore|unexpected field)/i.test(t) },
  { id: 'enum-expansion', points: 8, message: 'Covers enum expansion behavior.', test: t => /(enum|new value|unknown value|default case|switch statement|status values)/i.test(t) },
  { id: 'field-deprecation', points: 8, message: 'Documents field deprecation/removal.', test: t => /(deprecated field|field deprecation|deprecate|removal|Sunset|Deprecation)/i.test(t) },
  { id: 'versioning', points: 8, message: 'Explains versioning strategy.', test: t => /(versioning|API version|v\d|major version|minor version|date-based|header version)/i.test(t) },
  { id: 'migration-window', points: 7, message: 'States migration window/timeline.', test: t => /(migration window|timeline|notice period|\d+ days|\d+ months|deadline|sunset date)/i.test(t) },
  { id: 'changelog', points: 6, message: 'Mentions changelog/release notes.', test: t => /(changelog|release notes|announcement|notification|subscribe|email)/i.test(t) },
  { id: 'sdk-openapi', points: 7, message: 'Mentions SDK/OpenAPI/generated clients.', test: t => /(SDK|OpenAPI|generated client|codegen|schema|client library)/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes concrete before/after examples.', test: t => /(before|after|example|```json|```diff|curl)/i.test(t) && /(field|schema|version|deprecated|enum)/i.test(t) },
  { id: 'testing', points: 5, message: 'Mentions contract tests/sandbox.', test: t => /(contract test|test|sandbox|staging|mock|schema validation|CI)/i.test(t) },
  { id: 'webhooks-events', points: 4, message: 'Mentions event/webhook schema evolution.', test: t => /(webhook|event|message schema|event version|payload version)/i.test(t) },
  { id: 'errors', points: 3, message: 'Mentions error behavior for unsupported versions.', test: t => /(unsupported version|invalid version|400|410|426|error)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditSchemaEvolutionDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(schema|field|API)/i.test(text) && !/(compatibility|breaking|backward compatible)/i.test(text)) warnings.push('Schema docs should state compatibility and breaking-change policy.');
  if (/enum/i.test(text) && !/(unknown value|new value|default case|switch)/i.test(text)) warnings.push('Enum docs should warn clients to handle new/unknown values.');
  if (/(deprecat|remove|removal)/i.test(text) && !/(timeline|notice|migration|Sunset)/i.test(text)) warnings.push('Deprecation/removal docs should include migration timeline.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'compat-policy': 'Define backward/forward compatibility and schema evolution policy.',
    'additive-changes': 'List additive non-breaking changes such as new optional fields.',
    'breaking-changes': 'List breaking changes such as removals, renames, required fields, and type changes.',
    'unknown-fields': 'Tell clients to ignore unknown fields for forward compatibility.',
    'enum-expansion': 'Warn clients to handle unknown/new enum values.',
    'field-deprecation': 'Document field deprecation and removal process.',
    versioning: 'Explain API versioning strategy and version selection.',
    'migration-window': 'Publish notice period, migration window, and sunset timeline.',
    changelog: 'Link changelog/release notes/notifications.',
    'sdk-openapi': 'Explain SDK/OpenAPI/generated client behavior for schema changes.',
    examples: 'Add before/after JSON or diff examples.',
    testing: 'Recommend contract tests, sandbox, mock server, or schema validation in CI.',
    'webhooks-events': 'Cover event/webhook schema evolution too.',
    errors: 'Document unsupported/invalid version error behavior.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-schema-evolution-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
