import {SYSTEMS, getScene} from '../scene-atlas.js';
import {createWebGL2SceneRenderer} from './webgl2-scene-renderer.js';

export const GTX_ADAPTER_ID = 'gtx-webgl2';

export function createGtxAdapter({canvas, systemId, budget, environment, onFallback} = {}) {
  if (environment !== 'isolated-qa') throw new Error('gtx-environment-not-accepted');
  if (!SYSTEMS.includes(systemId)) throw new Error('gtx-system-unsupported');
  return createWebGL2SceneRenderer({canvas, scene: getScene(systemId), budget, powerPreference:'high-performance', onFallback});
}
