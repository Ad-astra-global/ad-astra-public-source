#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(ROOT, relative), 'utf8'));

function validate() {
  const reconciliation = readJson('public/release-reconciliation.json');
  const manifest = readJson('public/release-manifest.json');
  const catalog = readJson('public/products/revenue-catalog.json');
  const routes = readJson('public/route-release-evidence.json');
  const vercel = readJson('vercel.json');

  assert.equal(reconciliation.schema, 'ad-astra/public-release-reconciliation/v1');
  assert.match(reconciliation.candidateSha, /^[0-9a-f]{40}$/);
  assert.match(reconciliation.preflightMergeSha, /^[0-9a-f]{40}$/);
  assert.ok(reconciliation.sourceWorkflowRun === null ||
    (Number.isSafeInteger(reconciliation.sourceWorkflowRun) && reconciliation.sourceWorkflowRun > 0));
  const pins = [
    ['.github/workflows/adastra-isolated-ci.yml', /^\s*ref: ([a-f0-9]{40})\s*$/m],
    ['ci/ad-astra-isolated/preflight.mjs', /^\s*commit: '([a-f0-9]{40})',\s*$/m],
    ['ci/ad-astra-isolated/qualify-source.sh', /^sha='([a-f0-9]{40})'$/m],
  ];
  for (const [file, pattern] of pins) {
    assert.equal(fs.readFileSync(path.join(ROOT, file), 'utf8').match(pattern)?.[1],
      reconciliation.candidateSha, 'QA candidate pin mismatch: ' + file);
  }
  assert.equal(reconciliation.releaseStatus, 'qualification-gated');
  assert.equal(reconciliation.publicLaunchEnabled, false);
  assert.equal(reconciliation.engineAvailable, false);
  assert.equal(reconciliation.customerProductLaunchEnabled, false);
  assert.equal(reconciliation.checkoutEnabled, false);
  assert.equal(reconciliation.paymentCollectionEnabled, false);
  assert.equal(reconciliation.productionAccepted, false);
  assert.deepEqual(reconciliation.indexableRoutes, []);
  assert.deepEqual(reconciliation.approvedRoutes, []);
  assert.equal(reconciliation.automaticVercelDeployments, false);

  assert.equal(manifest.publicLaunchEnabled, false);
  assert.equal(manifest.engineAvailable, false);
  assert.equal(manifest.customerBudgetBridge.productionAccepted, false);
  assert.equal(manifest.customerWorkspace.productionAccepted, false);
  assert.equal(manifest.revenueCatalog.checkoutEnabled, false);
  assert.equal(manifest.revenueCatalog.paymentCollectionEnabled, false);
  assert.equal(manifest.revenueCatalog.productionAccepted, false);
  assert.deepEqual(manifest.indexableRoutes, []);

  assert.equal(catalog.activation.checkoutEnabled, false);
  assert.equal(catalog.activation.paymentCollectionEnabled, false);
  assert.equal(catalog.activation.productionAccepted, false);
  assert.equal(catalog.activation.approvalRequired, true);
  assert.deepEqual(catalog.workspaceBindings, [
    { productId: 'astra-lumen', runtimeProductId: 'learn', route: '/workspace/?product=learn', status: 'preview-bound' },
    { productId: 'beyond-physics', runtimeProductId: null, route: '/products/', status: 'catalog-only' },
    { productId: 'neural-visual-experience', runtimeProductId: null, route: '/products/', status: 'catalog-only' },
    { productId: 'governed-workflows', runtimeProductId: null, route: '/services/', status: 'catalog-only' }
  ]);

  assert.equal(routes.customerProductLaunchEnabled, false);
  assert.deepEqual(routes.approvedRoutes, []);
  for (const route of routes.routes) {
    assert.equal(route.decision, 'held');
    for (const gate of Object.values(route.gates)) {
      assert.equal(gate.status, 'pending');
      assert.equal(gate.evidenceRef, null);
    }
  }

  assert.equal(vercel.git.deploymentEnabled, false);
  return { candidateSha: reconciliation.candidateSha, status: reconciliation.releaseStatus };
}

if (require.main === module) {
  console.log(JSON.stringify(validate()));
}

module.exports = { validate };
