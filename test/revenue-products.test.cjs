'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  PRODUCTS,
  SOLUTIONS,
  WORKSPACE_BINDINGS,
  compileRevenueCatalog,
  getRevenueProduct,
  validateRevenueCatalog
} = require('../lib/revenue-products.cjs');

test('global revenue catalog compiles with explicit commercial boundaries', () => {
  const catalog = compileRevenueCatalog();
  assert.equal(validateRevenueCatalog(catalog), true);
  assert.equal(catalog.activation.mode, 'qualification-gated');
  assert.equal(catalog.activation.checkoutEnabled, false);
  assert.equal(catalog.activation.paymentCollectionEnabled, false);
  assert.equal(catalog.activation.productionAccepted, false);
  assert.equal(catalog.regionalPricing.multipliers.pinnedRegional, 1.1);
  assert.equal(catalog.products.length, PRODUCTS.length);
  assert.equal(catalog.solutions.length, SOLUTIONS.length);
  assert.equal(catalog.workspaceBindings.length, WORKSPACE_BINDINGS.length);
});

test('every product has a measurable value metric and plan path', () => {
  for (const product of PRODUCTS) {
    assert.ok(product.valueMetric, product.id);
    assert.ok(product.commercialModel, product.id);
    assert.ok(product.eligiblePlans.length > 0, product.id);
    assert.equal(product.activation, 'qualification-gated', product.id);
    assert.equal(product.status, 'implemented-candidate', product.id);
  }
  assert.equal(getRevenueProduct('astra-lumen').title, 'Astra Polaris');
  assert.equal(getRevenueProduct('astra-lumen').legacyTitle, 'Astra Lumen');
  assert.equal(getRevenueProduct('astra-lumen').runtimeProductId, 'learn');
  assert.equal(getRevenueProduct('astra-lumen').commercialModel, 'member-subscription');
  assert.equal(getRevenueProduct('missing-product'), null);
});

test('public catalog matches the governed implementation contract', () => {
  const publicPath = path.join(__dirname, '../public/products/revenue-catalog.json');
  const publicCatalog = JSON.parse(fs.readFileSync(publicPath, 'utf8'));
  assert.equal(validateRevenueCatalog(publicCatalog), true);
  assert.deepEqual(publicCatalog, compileRevenueCatalog());
  assert.deepEqual(publicCatalog.products.map(product => product.id), PRODUCTS.map(product => product.id));
  assert.deepEqual(publicCatalog.solutions.map(solution => solution.id), SOLUTIONS.map(solution => solution.id));
  assert.deepEqual(publicCatalog.workspaceBindings.map(binding => binding.productId), WORKSPACE_BINDINGS.map(binding => binding.productId));
  assert.deepEqual(publicCatalog.plans.map(plan => plan.id), ['free', 'pro', 'api', 'enterprise']);
  assert.equal(publicCatalog.activation.checkoutEnabled, false);
  assert.equal(publicCatalog.activation.paymentCollectionEnabled, false);
  assert.equal(publicCatalog.activation.productionAccepted, false);
  assert.equal(publicCatalog.products.find(product => product.id === 'astra-lumen').title, 'Astra Polaris');
  assert.equal(publicCatalog.claimBoundary.includes('no automatic checkout'), true);
  assert.equal('tenantId' in publicCatalog, false);
  assert.equal('credentials' in publicCatalog, false);
});


test('strict catalog contract rejects altered activation, plans, bindings and injected fields', () => {
  const changes = [
    c => {c.activation.approvalRequired = false;},
    c => {c.plans[0].checkoutEnabled = true;},
    c => {c.workspaceBindings[0].runtimeProductId = 'day';},
    c => {c.workspaceBindings[1] = {...c.workspaceBindings[0]};},
    c => {c.products[0].runtimeStatus = 'preview-bound';},
    c => {c.workspaceBindings[0].route = '/account/';},
    c => {c.products[0].unexpected = 'synthetic-injected-field';},
    c => {c.activation.paymentCollectionEnabled = true;}
  ];
  for (const change of changes) {
    const candidate = structuredClone(compileRevenueCatalog());
    change(candidate);
    assert.throws(() => validateRevenueCatalog(candidate));
  }
});

test('release and experience manifests agree with all governed revenue bindings and flags', () => {
  const catalog = compileRevenueCatalog();
  const release = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/release-manifest.json'), 'utf8'));
  const experience = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/experience-manifest.json'), 'utf8'));
  for (const manifest of [release.revenueCatalog, experience.revenueProducts]) {
    assert.deepEqual(manifest.plans, catalog.plans.map(plan => plan.id));
    assert.deepEqual(manifest.workspaceBindings, catalog.workspaceBindings);
    for (const flag of ['checkoutEnabled','paymentCollectionEnabled','productionAccepted']) {
      assert.equal(manifest[flag], catalog.activation[flag]);
    }
  }
  assert.equal(release.publicLaunchEnabled, false);
  assert.equal(release.engineAvailable, false);
  assert.equal(experience.publicLaunchEnabled, false);
});
