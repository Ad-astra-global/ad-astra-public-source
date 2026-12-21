const test = require('node:test');
const assert = require('node:assert/strict');
const { validate } = require('../scripts/check-public-release-reconciliation.cjs');

test('release reconciliation is bound and remains launch-gated', () => {
  const result = validate();
  assert.equal(result.candidateSha, 'ee9920730ca664eee3c90141505a951827bed803');
  assert.equal(result.status, 'qualification-gated');
});
