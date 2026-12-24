import {SYSTEMS, getScene} from '../scene-atlas.js';
import {createWebGL2SceneRenderer} from './webgl2-scene-renderer.js';

export const DESIGN_B_ADAPTER_ID = 'design-b-webgl2';

export function createDesignBAdapter({canvas, systemId, budget, onFallback} = {}) {
  if (!SYSTEMS.includes(systemId)) throw new Error('design-b-system-unsupported');
  return createWebGL2SceneRenderer({canvas, scene: getScene(systemId), budget, onFallback});
}
