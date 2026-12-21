'use strict';
const {isDeepStrictEqual} = require('node:util');

/**
 * Ad Astra Global Revenue Products Contract v1.
 * Commercially explicit, qualification-gated offer metadata.
 * No tenant data, credentials, payment calls, or production-acceptance claims.
 */

const VERSION = '1.0.0';
const REGIONAL_MULTIPLIERS = Object.freeze({
  global: 1,
  pinnedRegional: 1.1
});

const WORKSPACE_PRODUCTS = Object.freeze(['day', 'learn', 'career']);

const PLANS = Object.freeze({
  free: Object.freeze({
    id: 'free',
    billingModel: 'no-charge-preview',
    buyer: 'individual',
    checkoutEnabled: false,
    entitlements: Object.freeze(['guided_modes', 'limited_workspace'])
  }),
  pro: Object.freeze({
    id: 'pro',
    billingModel: 'workspace-subscription',
    buyer: 'individual',
    checkoutEnabled: false,
    entitlements: Object.freeze(['guided_modes', 'research_workspace', 'saved_work'])
  }),
  api: Object.freeze({
    id: 'api',
    billingModel: 'prepaid-api-credits',
    buyer: 'developer',
    checkoutEnabled: false,
    entitlements: Object.freeze(['api_access', 'usage_metering', 'routing_controls'])
  }),
  enterprise: Object.freeze({
    id: 'enterprise',
    billingModel: 'annual-contract',
    buyer: 'organization',
    checkoutEnabled: false,
    entitlements: Object.freeze(['tenant_controls', 'audit_exports', 'regional_policy', 'support_review'])
  })
});

const PRODUCTS = Object.freeze([
  Object.freeze({
    id: 'beyond-physics',
    title: 'Beyond Physics',
    direction: 'beyond-physics',
    runtimeProductId: null,
    runtimeStatus: 'catalog-only',
    offerType: 'knowledge-workspace',
    buyer: Object.freeze(['individual', 'organization']),
    valueMetric: 'active_workspace',
    commercialModel: 'workspace-subscription',
    eligiblePlans: Object.freeze(['free', 'pro', 'api', 'enterprise']),
    solutionFamily: 'intelligence-discovery',
    activation: 'qualification-gated',
    status: 'implemented-candidate'
  }),
  Object.freeze({
    id: 'astra-lumen',
    title: 'Astra Polaris',
    legacyTitle: 'Astra Lumen',
    direction: 'astra-lumen',
    runtimeProductId: 'learn',
    runtimeStatus: 'preview-bound',
    offerType: 'guided-intelligence',
    buyer: Object.freeze(['individual']),
    valueMetric: 'active_member',
    commercialModel: 'member-subscription',
    eligiblePlans: Object.freeze(['free', 'pro']),
    solutionFamily: 'personal-intelligence',
    activation: 'qualification-gated',
    status: 'implemented-candidate'
  }),
  Object.freeze({
    id: 'neural-visual-experience',
    title: 'Neural Visual Experience',
    direction: 'neural-visual-experience',
    runtimeProductId: null,
    runtimeStatus: 'catalog-only',
    offerType: 'visual-decision-system',
    buyer: Object.freeze(['organization']),
    valueMetric: 'published_experience',
    commercialModel: 'project-subscription',
    eligiblePlans: Object.freeze(['api', 'enterprise']),
    solutionFamily: 'visual-intelligence',
    activation: 'qualification-gated',
    status: 'implemented-candidate'
  }),
  Object.freeze({
    id: 'governed-workflows',
    title: 'Governed AI Workflows',
    direction: 'governed-workflows',
    runtimeProductId: null,
    runtimeStatus: 'catalog-only',
    offerType: 'controlled-workflow',
    buyer: Object.freeze(['organization', 'federal']),
    valueMetric: 'approved_workflow_run',
    commercialModel: 'annual-contract',
    eligiblePlans: Object.freeze(['enterprise']),
    solutionFamily: 'governed-operations',
    activation: 'qualification-gated',
    status: 'implemented-candidate'
  })
]);

const WORKSPACE_BINDINGS = Object.freeze([
  Object.freeze({productId: 'astra-lumen', runtimeProductId: 'learn', route: '/workspace/?product=learn', status: 'preview-bound'}),
  Object.freeze({productId: 'beyond-physics', runtimeProductId: null, route: '/products/', status: 'catalog-only'}),
  Object.freeze({productId: 'neural-visual-experience', runtimeProductId: null, route: '/products/', status: 'catalog-only'}),
  Object.freeze({productId: 'governed-workflows', runtimeProductId: null, route: '/services/', status: 'catalog-only'})
]);

const SOLUTIONS = Object.freeze([
  Object.freeze({
    id: 'personal-intelligence',
    title: 'Personal Intelligence',
    audience: 'individual',
    products: Object.freeze(['astra-lumen', 'beyond-physics']),
    revenuePath: 'member-subscription',
    valueMetric: 'active_member',
    firstAction: 'workspace-preview',
    activation: 'explicit-qualification'
  }),
  Object.freeze({
    id: 'team-knowledge',
    title: 'Team Knowledge',
    audience: 'organization',
    products: Object.freeze(['beyond-physics', 'neural-visual-experience']),
    revenuePath: 'seat-and-project-subscription',
    valueMetric: 'active_workspace',
    firstAction: 'solution-qualification',
    activation: 'explicit-qualification'
  }),
  Object.freeze({
    id: 'enterprise-governance',
    title: 'Enterprise Governance',
    audience: 'organization',
    products: Object.freeze(['governed-workflows', 'neural-visual-experience']),
    revenuePath: 'annual-contract',
    valueMetric: 'approved_workflow_run',
    firstAction: 'security-and-solution-review',
    activation: 'explicit-qualification'
  }),
  Object.freeze({
    id: 'federal-readiness',
    title: 'Federal Readiness',
    audience: 'federal',
    products: Object.freeze(['governed-workflows']),
    revenuePath: 'annual-contract',
    valueMetric: 'approved_workflow_run',
    firstAction: 'commercial-and-assurance-review',
    activation: 'explicit-qualification'
  })
]);

function assertId(id) {
  if (typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id) || id.length > 64) {
    throw Error('revenue-id-invalid');
  }
  return id;
}

function compileRevenueCatalog() {
  return Object.freeze({
    schema: 'ad-astra/global-revenue-catalog/v1',
    version: VERSION,
    publicRoute: '/products/',
    claimBoundary: 'directional-offer; no automatic checkout or production-acceptance claim',
    activation: Object.freeze({
      mode: 'qualification-gated',
      checkoutEnabled: false,
      paymentCollectionEnabled: false,
      productionAccepted: false,
      approvalRequired: true
    }),
    regionalPricing: Object.freeze({
      base: 'global',
      multipliers: REGIONAL_MULTIPLIERS,
      rule: 'pinned regional delivery may apply a 1.1x multiplier after commercial and tax review'
    }),
    plans: Object.freeze(Object.values(PLANS)),
    products: PRODUCTS,
    workspaceBindings: WORKSPACE_BINDINGS,
    solutions: SOLUTIONS
  });
}

function getRevenueProduct(id) {
  const productId = assertId(id);
  return PRODUCTS.find(product => product.id === productId) || null;
}

function validateRevenueCatalog(catalog) {
  if (!catalog || catalog.schema !== 'ad-astra/global-revenue-catalog/v1') {
    throw Error('revenue-catalog-schema-invalid');
  }
  if (catalog.activation?.checkoutEnabled !== false ||
      catalog.activation?.paymentCollectionEnabled !== false ||
      catalog.activation?.productionAccepted !== false) {
    throw Error('revenue-catalog-activation-boundary-failed');
  }
  if (catalog.regionalPricing?.multipliers?.pinnedRegional !== 1.1) {
    throw Error('revenue-regional-multiplier-invalid');
  }
  const productIds = new Set(catalog.products.map(product => product.id));
  if (!Array.isArray(catalog.workspaceBindings) || catalog.workspaceBindings.length !== catalog.products.length) {
    throw Error('revenue-workspace-binding-count-invalid');
  }
  for (const binding of catalog.workspaceBindings) {
    if (!productIds.has(binding.productId) ||
        (binding.runtimeProductId !== null && !WORKSPACE_PRODUCTS.includes(binding.runtimeProductId)) ||
        !['preview-bound', 'catalog-only'].includes(binding.status)) {
      throw Error('revenue-workspace-binding-invalid');
    }
  }
  for (const product of catalog.products) {
    assertId(product.id);
    if (!product.status || product.activation !== 'qualification-gated' || !['preview-bound', 'catalog-only'].includes(product.runtimeStatus)) {
      throw Error('revenue-product-gate-missing');
    }
    if (product.runtimeProductId !== null && !WORKSPACE_PRODUCTS.includes(product.runtimeProductId)) {
      throw Error('revenue-product-runtime-binding-invalid');
    }
    for (const plan of product.eligiblePlans) {
      if (!catalog.plans.some(candidate => candidate.id === plan)) {
        throw Error('revenue-product-plan-unknown');
      }
    }
  }
  for (const solution of catalog.solutions) {
    assertId(solution.id);
    if (solution.products.some(productId => !productIds.has(productId))) {
      throw Error('revenue-solution-product-unknown');
    }
  }
  // This versioned public artifact must exactly match the governed contract.
  // Reject injected fields, duplicate or mismatched bindings, and altered flags.
  if (!isDeepStrictEqual(catalog, compileRevenueCatalog())) {
    throw Error('revenue-catalog-contract-mismatch');
  }
  return true;
}

module.exports = {
  VERSION,
  REGIONAL_MULTIPLIERS,
  WORKSPACE_PRODUCTS,
  PLANS,
  PRODUCTS,
  SOLUTIONS,
  WORKSPACE_BINDINGS,
  compileRevenueCatalog,
  getRevenueProduct,
  validateRevenueCatalog
};
