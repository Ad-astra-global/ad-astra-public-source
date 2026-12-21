const test = require('node:test');
const assert = require('node:assert/strict');
const { validate } = require('../scripts/check-public-release-reconciliation.cjs');

test('release reconciliation is bound and remains launch-gated', () => {
  const result = validate();
  assert.equal(result.candidateSha, '8c0194d781786906f5dd1d47d47a16944de7e9fe');
  assert.equal(result.status, 'qualification-gated');
});
