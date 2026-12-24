'use strict';

const { SYSTEMS, GRAPHICS_CORE_VERSION } = require('./graphics-intelligence-core.cjs');
const { PROFILES, inspectFrameMetrics } = require('./graphics-capability-contract.cjs');

const ADAPTERS = Object.freeze({
  'design-b-webgl2': Object.freeze({
    adapterId: 'design-b-webgl2',
    experience: 'design-b',
    renderer: 'webgl2',
    environment: 'isolated-qa',
    systems: SYSTEMS,
    profiles: Object.freeze(['mobile', 'balanced']),
    fallback: 'static-poster+accessible-text'
  }),
  'gtx-webgl2': Object.freeze({
    adapterId: 'gtx-webgl2',
    experience: 'gtx',
    renderer: 'webgl2',
    environment: 'isolated-qa',
    systems: SYSTEMS,
    profiles: Object.freeze(['balanced', 'cinematic']),
    fallback: 'static-poster+accessible-text'
  })
});

function assertSystem(systemId) {
  if (!SYSTEMS.includes(systemId)) throw Error('graphics-system-unsupported');
  return systemId;
}

function getAdapterBinding(adapterId, systemId, profile) {
  const adapter = ADAPTERS[adapterId];
  if (!adapter) throw Error('graphics-adapter-unknown');
  assertSystem(systemId);
  if (!adapter.systems.includes(systemId)) throw Error('graphics-adapter-system-unbound');
  if (!PROFILES[profile] || !adapter.profiles.includes(profile)) throw Error('graphics-adapter-profile-unbound');
  return Object.freeze({
    ...adapter,
    systemId,
    profile,
    budget: PROFILES[profile],
    coreVersion: GRAPHICS_CORE_VERSION
  });
}

// Structural/budget verification only. Never an independent acceptance or authorization receipt.
function validateAdapterReceipt(receipt = {}) {
  const required = ['adapterId', 'systemId', 'profile', 'sourceSha', 'artifactDigest', 'environment', 'device', 'metrics', 'fallback'];
  for (const field of required) {
    if (receipt[field] === undefined || receipt[field] === null || receipt[field] === '') throw Error('graphics-receipt-' + field + '-required');
  }
  if (receipt.environment !== 'isolated-qa') throw Error('graphics-receipt-environment-invalid');
  if (typeof receipt.sourceSha !== 'string' || !/^[a-f0-9]{40}$/.test(receipt.sourceSha)) throw Error('graphics-receipt-source-invalid');
  if (typeof receipt.artifactDigest !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(receipt.artifactDigest)) throw Error('graphics-receipt-digest-invalid');
  const binding = getAdapterBinding(receipt.adapterId, receipt.systemId, receipt.profile);
  if (receipt.fallback !== 'none') throw Error('graphics-receipt-render-fallback-not-acceptance');
  for (const k of ['browser','gpu','os']) if (typeof receipt.device?.[k] !== 'string' || !receipt.device[k].trim() || receipt.device[k].length > 160) throw Error('graphics-receipt-device-invalid');
  if (!receipt.metrics || !inspectFrameMetrics(receipt.metrics, receipt.profile).pass) throw Error('graphics-receipt-metrics-invalid-or-over-budget');
  if (receipt.productionAuthorized === true || receipt.independentAcceptance === true || receipt.publicPromotion === true) throw Error('graphics-receipt-authority-not-permitted');
  return true;
}

module.exports = { ADAPTERS, assertSystem, getAdapterBinding, validateAdapterReceipt };
