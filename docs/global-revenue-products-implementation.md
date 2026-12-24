# Ad Astra Global Revenue Products — Implementation Record

Status: implemented candidate
Branch: `feat/global-revenue-products`
Public surface: `/products/`
Catalog: `/products/revenue-catalog.json`

## Delivered

- A versioned revenue catalog contract in `lib/revenue-products.cjs`.
- Four governed products:
  - Beyond Physics — knowledge workspace.
  - Astra Polaris — guided intelligence (internal ID: astra-lumen; legacy title: Astra Lumen).
  - Neural Visual Experience — visual decision system.
  - Governed AI Workflows — controlled workflow.
- Four solution families:
  - Personal Intelligence.
  - Team Knowledge.
  - Enterprise Governance.
  - Federal Readiness.
- Explicit value metrics: active member, active workspace, published experience and approved workflow run.
- Commercial models: member subscription, workspace subscription, seat/project subscription and annual contract.
- Plan eligibility across Free, Pro, API and Enterprise.
- Global pricing base with a 1.1x pinned-regional review multiplier.
- Product-surface cards and qualification CTAs on `/products/`.
- Release and experience manifest binding to the catalog.
- Astra Polaris is LearnPath preview-bound; Beyond Physics, Neural Visual Experience and Governed AI Workflows are catalog-only, not execution-ready.
- The public catalog does not replace canonical subscription, entitlement, or workspace authorization.
- Automated tests for schema integrity, product-to-plan mapping, solution references, privacy boundaries and activation gates.

## Acceptance boundary

The implementation is revenue-driven and production-oriented, but it does not claim that billing is live. The following remain fail-closed:

- checkout disabled;
- payment collection disabled;
- production acceptance false;
- activation qualification-gated;
- no tenant data, credentials or payment calls in the public catalog.

The next production promotion requires independent acceptance evidence for billing, entitlement enforcement, tax/regional review, security, customer-data boundaries, deployment health and human release authorization.
