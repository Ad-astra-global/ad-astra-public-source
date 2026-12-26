// A narrowly scoped review surface on the real homepage. Public activation is
// deliberately absent; a hostname/query check is not customer authorization.
const QA_HOST='ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app';
export function isGraphicsReviewLocation(location){
 if(!location||new URLSearchParams(location.search).get('aa-graphics-qa')!=='1'||location.pathname!=='/')return false;
 return (location.protocol==='https:'&&location.hostname===QA_HOST&&location.port==='')||
  (location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname));
}
export async function mountGraphicsReview(host=globalThis){
 if(!isGraphicsReviewLocation(host.location)||host.document.getElementById('aa-graphics-review'))return false;
 const [{SYSTEMS,getScene},{createGraphicsRuntime,isMobileGraphicsViewport}]=await Promise.all([import('./scene-atlas.js'),import('./runtime.js')]);
 const d=host.document;const anchor=d.querySelector('#neural-lab');if(!anchor)return false;
 const panel=d.createElement('section');panel.id='aa-graphics-review';panel.className='aa-graphics-review wrap';panel.setAttribute('aria-labelledby','aa-graphics-review-title');
 panel.innerHTML='<p class="eyebrow">AD ASTRA / ISOLATED GRAPHICS REVIEW</p><h2 id="aa-graphics-review-title">Seven visual systems.</h2><p>Conceptual visual studies only. This review is not live intelligence or production acceptance.</p><div class="aa-graphics-controls"><label for="aa-graphics-scene">Scene</label><select id="aa-graphics-scene"></select><label for="aa-graphics-adapter">Adapter</label><select id="aa-graphics-adapter"><option value="design-b">Design B</option><option value="gtx">GTX / RTX-class QA</option></select><button id="aa-graphics-start" type="button">Start 3D preview</button><button id="aa-graphics-stop" type="button">Use static view</button></div><div id="aa-graphics-visual" class="aa-graphics-visual" data-renderer="static"><img src="/assets/astra-lumen-neural-brain-960.jpg" alt="Conceptual neural-light poster" width="960" height="540" loading="lazy"><canvas id="aa-graphics-canvas" aria-hidden="true"></canvas></div><p id="aa-graphics-state" role="status" aria-live="polite">Static poster. Animation is off.</p><p id="aa-graphics-description"></p>';
 const sheet=d.createElement('link');sheet.rel='stylesheet';sheet.href='/graphics/homepage-qa-binding.css';d.head.append(sheet);anchor.after(panel);
 const $=id=>d.getElementById('aa-graphics-'+id);const scene=$('scene'),experience=$('adapter'),visual=$('visual'),state=$('state');let active=null;
 for(const id of SYSTEMS){const option=d.createElement('option');option.value=id;option.textContent=id;scene.append(option);}
 const describe=()=>{$('description').textContent=getScene(scene.value).description;};
 const staticView=(reason='Static poster. Animation is off.')=>{active?.dispose();active=null;visual.dataset.renderer='static';state.textContent=reason;};
 scene.addEventListener('change',()=>{staticView();describe();});experience.addEventListener('change',()=>staticView());$('stop').addEventListener('click',()=>staticView());
 $('start').addEventListener('click',event=>{
  staticView();if(!isGraphicsReviewLocation(host.location))return;
  const old=$('canvas'),canvas=d.createElement('canvas');canvas.id=old.id;canvas.setAttribute('aria-hidden','true');old.replaceWith(canvas);let fallback=null;
  active=createGraphicsRuntime({canvas,systemId:scene.value,experience:experience.value,environment:'isolated-qa',consent:true,event,host,mobile:isMobileGraphicsViewport(host.innerWidth),highPerformance:experience.value==='gtx',onFallback:reason=>{fallback=reason;visual.dataset.renderer='static';state.textContent='Static fallback: '+reason;}});
  if(active.renderer==='webgl2'){visual.dataset.renderer='webgl2';state.textContent='Conceptual WebGL2 preview — '+active.selection.profile;active.start();}
  else {visual.dataset.renderer='static';state.textContent='Static fallback: '+(fallback||active.selection.reason);}
 });
 describe();return true;
}
if(typeof document!=='undefined'&&isGraphicsReviewLocation(globalThis.location))mountGraphicsReview().catch(()=>{});
