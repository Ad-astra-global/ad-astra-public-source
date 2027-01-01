import {scenes} from './humanity-narrative.js';
import {createFlight,TOTAL} from './graphics/one-flight.js';
import {explicitStart,explicitSessionMotionConsent} from './graphics/hardware-gate.js';
const $=id=>document.getElementById(id),slot=$('gpu-slot'),prepare=$('prepare'),start=$('start'),pause=$('pause'),readFallback=$('read-fallback'),motionConsentButton=$('motion-consent'),stop=$('stop'),status=$('status'),metrics=$('metrics'),main=$('main');
const motion=matchMedia('(prefers-reduced-motion: reduce)'),connection=navigator.connection;
let active=null,canvas=null,textures=null,epoch=0,loading=false,seconds=0,lastUi=0,terminal=false,phase=-1,sessionMotionConsent=false;
function trusted(e){return explicitStart(e,{active:navigator.userActivation?.isActive,secure:isSecureContext,hidden:document.hidden,reduce:motion.matches&&!sessionMotionConsent,save:connection?.saveData})}
function blocked(){return (motion.matches&&!sessionMotionConsent)||connection?.saveData||document.hidden||!isSecureContext}
function say(s){status.textContent=s}
function setChapter(t){const n=Math.min(5,Math.floor(t/7));if(n!==phase){phase=n;const [label,headline,copy,mission]=scenes[n];$('chapter').textContent=label;$('headline').textContent=headline;$('chapter-copy').textContent=copy;$('mission').textContent=mission;$('phase').textContent=`0${n+1} / 06`;}const whole=Math.min(42,Math.floor(t));$('progress').value=t;$('clock').textContent=`00:${String(whole).padStart(2,'0')} / 00:42`;}
function sync(){const staticOnly=blocked()||terminal;motionConsentButton.hidden=!motion.matches||sessionMotionConsent||terminal||!!active||!!connection?.saveData||document.hidden||!isSecureContext;prepare.disabled=staticOnly||loading||!!textures;prepare.hidden=staticOnly||!!textures||!!active;readFallback.hidden=!staticOnly||!!active;start.hidden=staticOnly||!textures||!!active;start.disabled=staticOnly||!textures||!!active;pause.hidden=!active;pause.disabled=!active||seconds>=TOTAL;stop.hidden=!active;stop.disabled=!active;pause.textContent=active?.playing?'Pause':'Resume'}
function dispose(reason,permanent=false){epoch++;if(active)try{active.dispose()}catch{}active=null;canvas=null;slot.replaceChildren();delete main.dataset.rendering;if(permanent)terminal=true;seconds=0;metrics.textContent='Static view. Displayed FPS unverified.';setChapter(0);say(reason);sync()}
async function prepareTextures(event){
 if(!trusted(event)||blocked()||textures||loading||terminal)return;
 loading=true;const token=++epoch;say('Preparing the cinematic journey. No rendering started.');sync();
 const names=['planet','sky','arrival','cloud','frontier','giant','orbit'];
 try{const imgs=await Promise.all(names.map(name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=name==='arrival'?'/assets/arrival.png':'/assets/cinematic/ai-'+name+'.jpg'})));if(token!==epoch||blocked())return;textures=Object.fromEntries(names.map((name,i)=>[name,imgs[i]]));say('Textures ready. Begin to grant fresh motion consent.')}
 catch{say('Textures unavailable. The still and written journey remain available.')}
 finally{loading=false;sync()}
}
function begin(event){
 if(!trusted(event)||blocked()||!textures||active||terminal)return;
 const token=++epoch;canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');slot.replaceChildren(canvas);
 let first=true;
 try{active=createFlight({canvas,event,mobile:innerWidth<=720,textures,startAt:0,allowReducedMotion:sessionMotionConsent,onFrame:(t,s)=>{
 if(token!==epoch)return;seconds=t;setChapter(t);if(first){first=false;main.dataset.rendering='true';say('Cinematic journey in progress. Motion can be paused or stopped.')}
 if(t===TOTAL||performance.now()-lastUi>250){lastUi=performance.now();metrics.textContent=s.systems.length+' / 7 graphics systems · '+s.frames+' local frame submissions · '+s.bufferWidth+' × '+s.bufferHeight+' · Displayed FPS unverified.';sync()}
 },onComplete:()=>{if(token!==epoch)return;say('Journey complete. Stop to release graphics resources.');sync()},onFallback:reason=>{if(token!==epoch)return;dispose('Graphics unavailable. Original still remains: '+reason,true)}});active.play();sync()}
 catch(e){dispose('Graphics unavailable. Original still remains available.',true)}
}
prepare.addEventListener('click',prepareTextures);start.addEventListener('click',begin);
pause.addEventListener('click',event=>{if(!trusted(event)||!active||blocked())return;if(active.playing){active.pause();say('Journey paused.')}else if(seconds<TOTAL){active.play();say('Journey resumed.')}sync()});
stop.addEventListener('click',e=>{if(e.isTrusted===true){sessionMotionConsent=false;dispose('Journey stopped. Original still restored.')}});
function policyChanged(){sessionMotionConsent=false;if(blocked()){dispose('Motion, data or visibility policy requires static view.');}sync()}
motion.addEventListener?.('change',policyChanged);connection?.addEventListener?.('change',policyChanged);document.addEventListener('visibilitychange',policyChanged);window.addEventListener('pagehide',()=>{sessionMotionConsent=false;dispose('Leaving page; graphics released.')});
const transcript=$('transcript');motionConsentButton.addEventListener('click',event=>{if(!explicitSessionMotionConsent(event)||terminal||active)return;sessionMotionConsent=true;transcript.open=false;say('Motion enabled for this page only. Choose Experience the journey and Begin flight. Stop at any time; system preferences are unchanged.');sync();(textures?start:prepare).focus();});readFallback.addEventListener('click',event=>{if(event.isTrusted!==true||(!blocked()&&!terminal))return;transcript.open=true;transcript.querySelector('summary').focus();say('Written journey opened. Motion remains off.');});document.querySelector('nav a[href="#transcript"]')?.addEventListener('click',()=>{transcript.open=true});
setChapter(0);prepare.hidden=false;sync();
if(connection?.saveData)say('Motion is off by your data-saving preference. Read the written journey; cinematic motion is unavailable while data saving is enabled.');
else if(motion.matches)say(motionConsentButton.hidden?'Motion is off by your device preference. Read the written journey.':'Motion is off by your device preference. Read the journey or explicitly enable cinematic motion for this page only.');
