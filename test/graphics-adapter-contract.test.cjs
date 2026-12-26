'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {SYSTEMS} = require('../lib/graphics-intelligence-core.cjs');
const {PROFILES} = require('../lib/graphics-capability-contract.cjs');
const {ADAPTERS, getAdapterBinding, validateAdapterReceipt} = require('../lib/graphics-adapters-contract.cjs');

const bindings = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config/graphics-adapter-bindings.json'), 'utf8'));

test('adapter manifest covers every core system in Design B and GTX', () => {
  assert.deepEqual(bindings.systems, SYSTEMS);
  assert.equal(bindings.bindings.length, SYSTEMS.length);
  for (const row of bindings.bindings) {
    assert.equal(row.designB, 'design-b-webgl2');
    assert.equal(row.gtx, 'gtx-webgl2');
    assert.ok(getAdapterBinding(row.designB, row.systemId, 'mobile'));
    assert.ok(getAdapterBinding(row.gtx, row.systemId, 'cinematic'));
  }
});

test('adapters expose only accepted profile assignments', () => {
  assert.deepEqual(Object.keys(ADAPTERS).sort(), ['design-b-webgl2', 'gtx-webgl2']);
  assert.deepEqual(ADAPTERS['design-b-webgl2'].profiles, ['mobile', 'balanced']);
  assert.deepEqual(ADAPTERS['gtx-webgl2'].profiles, ['balanced', 'cinematic']);
  assert.throws(() => getAdapterBinding('gtx-webgl2', 'neural-field', 'mobile'), /profile-unbound/);
  assert.throws(() => getAdapterBinding('design-b-webgl2', 'unknown', 'balanced'), /system-unsupported/);
  assert.ok(PROFILES.cinematic.maxTextureMB >= PROFILES.balanced.maxTextureMB);
});

test('public activation and WebGPU remain disabled', () => {
  assert.equal(bindings.publicActivation, false);
  assert.equal(bindings.productionPromotion, false);
  assert.equal(bindings.rendererPolicy.webgpu, 'not-accepted');
});

test('acceptance receipts require exact source, artifact, device and metric evidence', () => {
  const receipt = {adapterId: 'design-b-webgl2', systemId: 'cosmic-atlas', profile: 'balanced', sourceSha: 'a'.repeat(40), artifactDigest: 'sha256:'+'b'.repeat(64), environment:'isolated-qa', device: {gpu: 'fixture GPU', browser:'fixture browser', os:'fixture OS'}, metrics: {fps:60,drawCalls:1,textureMB:0,particles:0,dpr:1}, fallback: 'none'};
  assert.equal(validateAdapterReceipt(receipt), true);
  assert.throws(() => validateAdapterReceipt({...receipt, artifactDigest: ''}), /artifactDigest-required/);
});
