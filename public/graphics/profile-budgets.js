/* Generated from the canonical capability contract. */
const deepFreeze = value => { if(value && typeof value === 'object'){Object.values(value).forEach(deepFreeze);Object.freeze(value);}return value; };
export const PROFILES = deepFreeze({
  "static": {
    "maxDpr": 1,
    "maxDrawCalls": 0,
    "maxTextureMB": 0,
    "maxParticles": 0,
    "minFps": 0,
    "postprocessing": false
  },
  "mobile": {
    "maxDpr": 1.5,
    "maxDrawCalls": 80,
    "maxTextureMB": 64,
    "maxParticles": 3500,
    "minFps": 30,
    "postprocessing": false
  },
  "balanced": {
    "maxDpr": 2,
    "maxDrawCalls": 180,
    "maxTextureMB": 256,
    "maxParticles": 18000,
    "minFps": 45,
    "postprocessing": true
  },
  "cinematic": {
    "maxDpr": 2,
    "maxDrawCalls": 300,
    "maxTextureMB": 512,
    "maxParticles": 60000,
    "minFps": 55,
    "postprocessing": true
  }
});
