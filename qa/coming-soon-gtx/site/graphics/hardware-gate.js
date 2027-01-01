// Route-local, fail-closed allowlist for designated private QA devices.
// Browser identity is only a hint; physical independent qualification remains absent.
const deny = /software|swiftshader|llvmpipe|softpipe|swrast|lavapipe|virtual|remote|basic render|cpu|unknown|mesa offscreen|warp|fallback/i;
const match = [
 [/nvidia/i,/nvidia.*(?:geforce\s+)?rtx\s*5070\b/i],
 [/nvidia/i,/nvidia.*rtx\s*pro\s*4500\b/i],
 [/intel/i,/intel.*arc.*140v\b/i],
];
export function classifyHardware(vendor,renderer){
 if(typeof vendor!=='string'||typeof renderer!=='string'||!vendor.trim()||!renderer.trim()||deny.test(vendor+' '+renderer))return false;
 return match.some(([v,r])=>v.test(vendor)&&r.test(renderer));
}
export function assertTrustedWebGL2(gl){
 const d=gl?.getExtension('WEBGL_debug_renderer_info');
 if(!d||!d.UNMASKED_VENDOR_WEBGL||!d.UNMASKED_RENDERER_WEBGL)throw Error('Renderer identity unavailable');
 const vendor=gl.getParameter(d.UNMASKED_VENDOR_WEBGL),renderer=gl.getParameter(d.UNMASKED_RENDERER_WEBGL);
 if(!classifyHardware(vendor,renderer))throw Error('Renderer identity not in designated QA hardware allowlist');
 return renderer;
}
export function explicitStart(event,ctx={active:globalThis.navigator?.userActivation?.isActive,secure:globalThis.isSecureContext,hidden:globalThis.document?.hidden,reduce:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,save:globalThis.navigator?.connection?.saveData}){
 return event?.isTrusted===true&&ctx.active===true&&ctx.secure===true&&!ctx.hidden&&!ctx.reduce&&!ctx.save;
}

// A distinct trusted gesture, only for this in-memory page session. No OS setting is altered.
export function explicitSessionMotionConsent(event,ctx={active:globalThis.navigator?.userActivation?.isActive,secure:globalThis.isSecureContext,hidden:globalThis.document?.hidden,reduce:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,save:globalThis.navigator?.connection?.saveData}){
 return event?.isTrusted===true&&ctx.active===true&&ctx.secure===true&&ctx.hidden===false&&ctx.reduce===true&&!ctx.save;
}

// Guidance matches the exact motion-consent controls; data saver cannot be overridden.
export function initialPolicyMessage({secure,hidden,reduce,save}){
 if(save)return 'Data saver is on. Motion remains off; read the written journey.';
 if(secure!==true||hidden!==false)return 'Motion is unavailable in this view. Read the written journey.';
 if(reduce)return 'Motion is off by your device preference. Read the journey or explicitly enable cinematic motion for this page only.';
 return null;
}
