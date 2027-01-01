// Byte-identical source contract projection; generated from f1242f99545896a5d5e04544aeebf52a70151a34. No runtime promotion.
export const POLICY_ID="AA-GTX-RUNTIME-ENFORCEMENT-v1";
const profiles={"static":{"maxDpr":1,"maxDrawCalls":0,"maxTextureMB":0,"maxParticles":0,"minFps":0,"postprocessing":false},"mobile":{"maxDpr":1.5,"maxDrawCalls":80,"maxTextureMB":64,"maxParticles":3500,"minFps":30,"postprocessing":false},"balanced":{"maxDpr":2,"maxDrawCalls":180,"maxTextureMB":256,"maxParticles":18000,"minFps":45,"postprocessing":true},"cinematic":{"maxDpr":2,"maxDrawCalls":300,"maxTextureMB":512,"maxParticles":60000,"minFps":55,"postprocessing":true}};

export const PROFILES=Object.freeze(Object.fromEntries(Object.entries(profiles).map(([k,v])=>[k,Object.freeze(v)])));
const LIMITS=Object.freeze({mobile:1440000,balanced:2073600,cinematic:8294400});
export function selectJourneyProfile({mobile=false,renderer='',explicitConsent=false,saveData=false,reducedMotion=false}={}){
 if(!explicitConsent||saveData||reducedMotion)return Object.freeze({profile:'static',budget:PROFILES.static,maxPixels:0,targetSubmissionFps:0,productionAuthorized:false});
 const profile=mobile?'mobile':/NVIDIA.*(?:RTX|GTX)/i.test(renderer)?'cinematic':'balanced';
 return Object.freeze({profile,budget:PROFILES[profile],maxPixels:LIMITS[profile],targetSubmissionFps:profile==='mobile'?30:60,productionAuthorized:false});
}
export function canonicalBudget(budget){const profile=Object.keys(PROFILES).find(k=>Object.keys(PROFILES[k]).every(x=>budget?.[x]===PROFILES[k][x])&&Object.keys(budget??{}).length===Object.keys(PROFILES[k]).length);if(!profile||profile==='static')throw Error('CANONICAL_GRAPHICS_BUDGET_REQUIRED');return profile;}
export function mipmappedRgbaBytes(w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>4096||h>4096)throw Error('TEXTURE_DIMENSION_INVALID');let total=0;for(;;){total+=w*h*4;if(w===1&&h===1)return total;w=Math.max(1,Math.floor(w/2));h=Math.max(1,Math.floor(h/2));}}
export function enforceFrame({profile,width,height,dpr,sourceTextureBytes,renderTargetBytes,drawCalls,particles,postprocessing}={}){
 const b=PROFILES[profile],floor=LIMITS[profile];if(!b||!floor)throw Error('GRAPHICS_PROFILE_NOT_ADMITTED');
 for(const [k,v] of Object.entries({width,height,dpr,sourceTextureBytes,renderTargetBytes,drawCalls,particles}))if(!Number.isFinite(v)||v<0)throw Error('INVALID_GRAPHICS_METRIC:'+k);
 if(!Number.isInteger(width)||!Number.isInteger(height)||!Number.isInteger(drawCalls)||!Number.isInteger(particles)||width<1||height<1||dpr<=0)throw Error('INVALID_GRAPHICS_FRAME');
 if(width*height>floor)throw Error('RENDER_PIXEL_BUDGET');
 if(dpr>b.maxDpr)throw Error('DPR_BUDGET');
 if(sourceTextureBytes+renderTargetBytes>b.maxTextureMB*1048576)throw Error('ESTIMATED_TEXTURE_ALLOCATION_BUDGET');
 if(drawCalls>b.maxDrawCalls)throw Error('DRAW_CALL_BUDGET');
 if(particles>b.maxParticles)throw Error('PARTICLE_BUDGET');
 if(typeof postprocessing!=='boolean'||postprocessing&&!b.postprocessing)throw Error('POSTPROCESSING_NOT_ALLOWED');
 return Object.freeze({profile,policyId:POLICY_ID,estimatedTextureMiB:(sourceTextureBytes+renderTargetBytes)/1048576,drawCalls,particles,postprocessing,dpr,bufferPixels:width*height,displayedFps:null,productionAuthorized:false});
}
export function adapterAdmission(id){return Object.freeze({id,classification:id==='public-webgl2-journey'?'LOCAL_QA_ONLY':id==='SP-02'?'LOCAL_DEVELOPMENT_ONLY':'UNQUALIFIED_DISABLED',productionAuthorized:false,providerDispatch:false,publicRelease:false,independentReceipt:null});}

// Single cadence phase; skip missed deadlines without catch-up draws. Submission timestamps are not display feedback.
export function nextSubmissionDeadline(now,nextDue,step){if(!Number.isFinite(now)||!Number.isFinite(step)||step<=0||nextDue!==null&&!Number.isFinite(nextDue))throw Error('INVALID_SUBMISSION_CLOCK');return nextDue===null?now+step:nextDue+Math.max(1,Math.floor((now+.01-nextDue)/step)+1)*step;}
