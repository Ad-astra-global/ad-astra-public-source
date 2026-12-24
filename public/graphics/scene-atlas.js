/* Generated browser boundary for lib/graphics-intelligence-core.cjs v0.1.0. */
export const GRAPHICS_CORE_VERSION = '0.1.0';
export const SYSTEMS = Object.freeze([
  'neural-field', 'cosmic-atlas', 'scientific-field', 'industrial-twin',
  'knowledge-graph', 'temporal-flow', 'data-landscape'
]);

const scenes = {
  'neural-field': ['origin', 'connected-origin', 'identity', 'AD ASTRA Intelligence'],
  'cosmic-atlas': ['cosmos', 'orbital-field', 'exploration', 'Space and Earth'],
  'scientific-field': ['science', 'wave-lattice', 'scientific', 'Scientific Intelligence'],
  'industrial-twin': ['industry', 'process-lattice', 'operational', 'Industrial Intelligence'],
  'knowledge-graph': ['knowledge', 'semantic-network', 'learning', 'Universal Knowledge'],
  'temporal-flow': ['time', 'chronological-ribbon', 'personal', 'Daily Life Intelligence'],
  'data-landscape': ['data', 'quantitative-landscape', 'analytical', 'Analytical Intelligence']
};

export const SCENE_ATLAS = Object.freeze(Object.fromEntries(SYSTEMS.map(systemId => {
  const [id, motif, visualRole, title] = scenes[systemId];
  return [systemId, Object.freeze({
    schema: 'ad-astra/graphics-scene/v1',
    coreVersion: GRAPHICS_CORE_VERSION,
    id: 'ad-astra-' + id,
    title,
    system: systemId,
    visualRole,
    provenance: Object.freeze({kind: 'concept', sourceId: null, observedAt: null, modelId: null, assumptions: null}),
    accessibility: Object.freeze({label: title + ': conceptual visual study', staticDescription: title + ' conceptual visual study'}),
    interaction: Object.freeze({defaultMode: 'static', activation: 'explicit'}),
    composition: Object.freeze({motif})
  })];
})));

export function getScene(systemId) {
  return SCENE_ATLAS[systemId] || null;
}
