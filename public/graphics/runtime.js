import {SYSTEMS, getScene} from './scene-atlas.js';
import {createDesignBAdapter} from './adapters/design-b-webgl2.js';
import {createGtxAdapter} from './adapters/gtx-webgl2.js';

const LIMITS = Object.freeze({
  static: {maxDpr: 1, postprocessing: false},
  mobile: {maxDpr: 1.5, postprocessing: false},
  balanced: {maxDpr: 2, postprocessing: true},
  cinematic: {maxDpr: 2, postprocessing: true}
});
const ADAPTER_PROFILES = Object.freeze({
  'design-b': Object.freeze(['mobile', 'balanced']),
  gtx: Object.freeze(['balanced', 'cinematic'])
});

export function chooseBrowserGraphicsProfile({webgl2 = false, webgpu = false, reducedMotion = false, saveData = false, mobile = false, highPerformance = false, explicit3DConsent = false} = {}) {
  if (!explicit3DConsent) return {renderer: 'static', profile: 'static', reason: 'consent-required', budget: LIMITS.static};
  if (reducedMotion) return {renderer: 'static', profile: 'static', reason: 'reduced-motion', budget: LIMITS.static};
  if (saveData) return {renderer: 'static', profile: 'static', reason: 'data-saver', budget: LIMITS.static};
  if (!webgl2 && !webgpu) return {renderer: 'static', profile: 'static', reason: 'gpu-unavailable', budget: LIMITS.static};
  if (!webgl2) return {renderer: 'static', profile: 'static', reason: 'webgpu-not-accepted', budget: LIMITS.static};
  const profile = mobile ? 'mobile' : (highPerformance ? 'cinematic' : 'balanced');
  return {renderer: 'webgl2', profile, reason: 'explicit-opt-in', budget: LIMITS[profile]};
}

export function createGraphicsRuntime({canvas, systemId, experience = 'design-b', environment = 'isolated-qa', consent = false, mobile = false, highPerformance = false, saveData = false, reducedMotion = false, onFallback} = {}) {
  if (!canvas || !SYSTEMS.includes(systemId) || !getScene(systemId)) throw new Error('graphics-runtime-input-invalid');
  const webgl2 = Boolean(canvas.getContext?.('webgl2'));
  const selection = chooseBrowserGraphicsProfile({webgl2, mobile, highPerformance, saveData, reducedMotion, explicit3DConsent: consent});
  if (selection.renderer === 'static') {
    onFallback?.(selection.reason);
    return {selection, renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  if (!ADAPTER_PROFILES[experience]?.includes(selection.profile)) {
    onFallback?.('ADAPTER_PROFILE_UNBOUND');
    return {selection: {...selection, renderer: 'static', reason: 'adapter-profile-unbound'}, renderer: 'static', start() {}, stop() {}, dispose() {}};
  }
  const create = experience === 'design-b' ? createDesignBAdapter : createGtxAdapter;
  const renderer = create({canvas, systemId, budget: selection.budget, environment, onFallback});
  return {selection, renderer: renderer.renderer, ...renderer};
}
