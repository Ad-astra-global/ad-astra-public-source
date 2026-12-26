/* Generated from the canonical core. Run scripts/build-graphics-browser-boundary.cjs; do not hand-edit. */
const deepFreeze = value => { if(value && typeof value === 'object'){Object.values(value).forEach(deepFreeze);Object.freeze(value);}return value; };
export const GRAPHICS_ATLAS = deepFreeze({
  "schema": "ad-astra/graphics-atlas/v1",
  "version": "0.1.0",
  "identity": "AD ASTRA",
  "systems": [
    "neural-field",
    "cosmic-atlas",
    "scientific-field",
    "industrial-twin",
    "knowledge-graph",
    "temporal-flow",
    "data-landscape"
  ],
  "scenes": [
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-origin",
      "title": "AD ASTRA Intelligence",
      "description": "A living constellation of knowledge, physics and human intelligence",
      "system": "neural-field",
      "variant": "canonical",
      "visualRole": "identity",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "AD ASTRA Intelligence: A living constellation of knowledge, physics and human intelligence",
        "staticDescription": "A living constellation of knowledge, physics and human intelligence",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "connected-origin",
        "root": {
          "id": "ad-astra-origin-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-origin-field",
              "kind": "procedural-field",
              "geometry": "connected-origin",
              "semanticRole": "identity"
            },
            {
              "id": "ad-astra-origin-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-origin-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    },
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-cosmos",
      "title": "Space and Earth",
      "description": "Planetary and orbital intelligence atlas",
      "system": "cosmic-atlas",
      "variant": "canonical",
      "visualRole": "exploration",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "Space and Earth: Planetary and orbital intelligence atlas",
        "staticDescription": "Planetary and orbital intelligence atlas",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "orbital-field",
        "root": {
          "id": "ad-astra-cosmos-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-cosmos-field",
              "kind": "procedural-field",
              "geometry": "orbital-field",
              "semanticRole": "exploration"
            },
            {
              "id": "ad-astra-cosmos-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-cosmos-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    },
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-science",
      "title": "Scientific Intelligence",
      "description": "Scientific concepts rendered as explainable geometry",
      "system": "scientific-field",
      "variant": "canonical",
      "visualRole": "scientific",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "Scientific Intelligence: Scientific concepts rendered as explainable geometry",
        "staticDescription": "Scientific concepts rendered as explainable geometry",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "wave-lattice",
        "root": {
          "id": "ad-astra-science-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-science-field",
              "kind": "procedural-field",
              "geometry": "wave-lattice",
              "semanticRole": "scientific"
            },
            {
              "id": "ad-astra-science-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-science-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    },
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-industry",
      "title": "Industrial Intelligence",
      "description": "Measured systems and simulations, each visibly distinguished",
      "system": "industrial-twin",
      "variant": "canonical",
      "visualRole": "operational",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "Industrial Intelligence: Measured systems and simulations, each visibly distinguished",
        "staticDescription": "Measured systems and simulations, each visibly distinguished",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "process-lattice",
        "root": {
          "id": "ad-astra-industry-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-industry-field",
              "kind": "procedural-field",
              "geometry": "process-lattice",
              "semanticRole": "operational"
            },
            {
              "id": "ad-astra-industry-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-industry-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    },
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-knowledge",
      "title": "Universal Knowledge",
      "description": "Explicit topic relationships, never hidden model reasoning",
      "system": "knowledge-graph",
      "variant": "canonical",
      "visualRole": "learning",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "Universal Knowledge: Explicit topic relationships, never hidden model reasoning",
        "staticDescription": "Explicit topic relationships, never hidden model reasoning",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "semantic-network",
        "root": {
          "id": "ad-astra-knowledge-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-knowledge-field",
              "kind": "procedural-field",
              "geometry": "semantic-network",
              "semanticRole": "learning"
            },
            {
              "id": "ad-astra-knowledge-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-knowledge-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    },
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-time",
      "title": "Daily Life Intelligence",
      "description": "Time and progress without exposing personal records",
      "system": "temporal-flow",
      "variant": "canonical",
      "visualRole": "personal",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "Daily Life Intelligence: Time and progress without exposing personal records",
        "staticDescription": "Time and progress without exposing personal records",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "chronological-ribbon",
        "root": {
          "id": "ad-astra-time-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-time-field",
              "kind": "procedural-field",
              "geometry": "chronological-ribbon",
              "semanticRole": "personal"
            },
            {
              "id": "ad-astra-time-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-time-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    },
    {
      "schema": "ad-astra/graphics-scene/v1",
      "coreVersion": "0.1.0",
      "id": "ad-astra-data",
      "title": "Analytical Intelligence",
      "description": "Auditable dimensions, scales and sources",
      "system": "data-landscape",
      "variant": "canonical",
      "visualRole": "analytical",
      "provenance": {
        "kind": "concept",
        "sourceId": null,
        "observedAt": null,
        "modelId": null,
        "assumptions": null
      },
      "accessibility": {
        "label": "Analytical Intelligence: Auditable dimensions, scales and sources",
        "staticDescription": "Auditable dimensions, scales and sources",
        "automaticMotion": false
      },
      "interaction": {
        "defaultMode": "static",
        "activation": "explicit",
        "inputs": [
          "pointer",
          "keyboard",
          "touch"
        ],
        "interactive": false
      },
      "composition": {
        "motif": "quantitative-landscape",
        "root": {
          "id": "ad-astra-data-root",
          "kind": "composition",
          "children": [
            {
              "id": "ad-astra-data-field",
              "kind": "procedural-field",
              "geometry": "quantitative-landscape",
              "semanticRole": "analytical"
            },
            {
              "id": "ad-astra-data-focus",
              "kind": "focus-anchor",
              "semanticRole": "navigation"
            },
            {
              "id": "ad-astra-data-annotation",
              "kind": "accessible-annotation",
              "semanticRole": "explanation"
            }
          ]
        }
      },
      "palette": {
        "background": "#050b15",
        "space": "#101e34",
        "signal": "#65d6e8",
        "energy": "#e4b878",
        "matter": "#9faaf8",
        "warning": "#e5a16d",
        "foreground": "#eaf2ff",
        "typography": {
          "display": "system-ui",
          "data": "ui-monospace"
        },
        "motion": {
          "idleSeconds": 18,
          "focusSeconds": 2.4,
          "transitionSeconds": 0.65
        },
        "lighting": {
          "ambient": 0.3,
          "key": 1.2,
          "rim": 0.75
        }
      }
    }
  ]
});
export const GRAPHICS_CORE_VERSION = GRAPHICS_ATLAS.version;
export const SYSTEMS = GRAPHICS_ATLAS.systems;
export const SCENE_ATLAS = deepFreeze(Object.fromEntries(GRAPHICS_ATLAS.scenes.map(scene=>[scene.system,scene])));
export function getScene(id){return Object.hasOwn(SCENE_ATLAS,id)?SCENE_ATLAS[id]:null;}
