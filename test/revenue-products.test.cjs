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
  assert.deepEqual(Object.keys(catalog.plans), undefined);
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
