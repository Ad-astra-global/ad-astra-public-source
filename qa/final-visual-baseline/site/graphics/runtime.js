import {SYSTEMS, getScene} from './scene-atlas.js';
import {PROFILES} from './profile-budgets.js';
import {createDesignBAdapter} from './adapters/design-b-webgl2.js';
import {createGtxAdapter} from './adapters/gtx-webgl2.js';
export function isMobileGraphicsViewport(width){return !Number.isFinite(width)||width<=767;}
const ADAPTER_PROFILES=Object.freeze({'design-b':Object.freeze(['mobile','balanced']),gtx:Object.freeze(['balanced','cinematic'])});
const staticSelection=reason=>({renderer:'static',profile:'static',reason,budget:PROFILES.static});
export function chooseBrowserGraphicsProfile({webgl2=false,webgpu=false,reducedMotion=false,saveData=false,mobile=false,highPerformance=false,explicit3DConsent=false,experience='design-b'}={}){
 if(!explicit3DConsent)return staticSelection('consent-required');
 if(reducedMotion)return staticSelection('reduced-motion');
 if(saveData)return staticSelection('data-saver');
 if(!webgl2)return staticSelection(webgpu?'webgpu-not-accepted':'gpu-unavailable');
 if(!Object.hasOwn(ADAPTER_PROFILES,experience))return staticSelection('adapter-unbound');
 const preferred=mobile?'mobile':highPerformance?'cinematic':'balanced';
 // Do not raise a mobile budget to meet a desktop-only adapter.
 if(mobile&&!ADAPTER_PROFILES[experience].includes('mobile'))return staticSelection('adapter-profile-unbound');
 const profile=ADAPTER_PROFILES[experience].includes(preferred)?preferred:'balanced';
 return {renderer:'webgl2',profile,reason:'explicit-opt-in',budget:PROFILES[profile]};
}
export function createGraphicsRuntime({canvas,systemId,experience='design-b',environment,consent=false,event,host=globalThis,mobile=false,highPerformance=false,onFallback}={}){
 if(!canvas||!SYSTEMS.includes(systemId)||!getScene(systemId))throw Error('graphics-runtime-input-invalid');
 const fallback=reason=>{onFallback?.(reason);return {selection:staticSelection(reason),renderer:'static',start(){},stop(){},dispose(){}};};
 // Caller classification is a protective development invariant, not production authorization.
 if(environment!=='isolated-qa')return fallback('isolated-qa-required');
 if(!Object.hasOwn(ADAPTER_PROFILES,experience))return fallback('adapter-unbound');
 const motion=host.matchMedia?.('(prefers-reduced-motion: reduce)');const connection=host.navigator?.connection;
 const allowed=()=>host.isSecureContext===true&&!host.document?.hidden&&motion?.matches!==true&&connection?.saveData!==true;
 if(!consent||event?.isTrusted!==true||!['click','keydown','pointerup'].includes(event.type)||host.navigator?.userActivation?.isActive!==true)return fallback('trusted-consent-required');
 if(!allowed())return fallback('device-policy-denied');
 const selection=chooseBrowserGraphicsProfile({webgl2:true,mobile,highPerformance,explicit3DConsent:true,experience});
 if(selection.renderer==='static')return fallback(selection.reason);
 const create=experience==='design-b'?createDesignBAdapter:createGtxAdapter;
 const renderer=create({canvas,systemId,budget:selection.budget,environment,onFallback});
 if(renderer.renderer!=='webgl2')return {selection:staticSelection('renderer-unavailable'),...renderer};
 let disposed=false;
 const dispose=()=>{if(disposed)return;disposed=true;renderer.dispose();host.document?.removeEventListener?.('visibilitychange',onPolicy);motion?.removeEventListener?.('change',onPolicy);connection?.removeEventListener?.('change',onPolicy);host.removeEventListener?.('pagehide',dispose);canvas.removeEventListener?.('webglcontextlost',onLost);};
 const onPolicy=()=>{if(!allowed()){dispose();onFallback?.('device-policy-changed');}};
 const onLost=()=>{dispose();onFallback?.('context-lost');};
 host.document?.addEventListener?.('visibilitychange',onPolicy);motion?.addEventListener?.('change',onPolicy);connection?.addEventListener?.('change',onPolicy);host.addEventListener?.('pagehide',dispose);canvas.addEventListener?.('webglcontextlost',onLost);
 return {selection,renderer:'webgl2',start(){if(!disposed&&allowed())renderer.start();},stop(){if(!disposed)renderer.stop();},dispose};
}
