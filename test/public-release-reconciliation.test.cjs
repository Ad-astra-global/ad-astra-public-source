const test = require('node:test');
const assert = require('node:assert/strict');
const { validate } = require('../scripts/check-public-release-reconciliation.cjs');

test('release reconciliation is bound and remains launch-gated', () => {
  const result = validate();
  assert.equal(result.candidateSha, '92106eab004d8e71fd6d23b70de6730d3d1d14c7');
  assert.equal(result.status, 'qualification-gated');
});
