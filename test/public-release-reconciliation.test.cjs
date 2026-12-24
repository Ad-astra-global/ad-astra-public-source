const test = require('node:test');
const assert = require('node:assert/strict');
const { validate } = require('../scripts/check-public-release-reconciliation.cjs');

test('release reconciliation is bound and remains launch-gated', () => {
  const result = validate();
  assert.equal(result.candidateSha, 'eeb1c2ac28fa96e6d24a8feb3ee722c24a264116');
  assert.equal(result.status, 'qualification-gated');
});
