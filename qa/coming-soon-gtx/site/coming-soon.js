import {createFlight,TOTAL} from './graphics/one-flight.js';
import {explicitStart} from './graphics/hardware-gate.js';
const $=id=>document.getElementById(id),slot=$('gpu-slot'),prepare=$('prepare'),start=$('start'),pause=$('pause'),stop=$('stop'),status=$('status'),metrics=$('metrics');
const motion=matchMedia('(prefers-reduced-motion: reduce)'),connection=navigator.connection;
const scenes=[
 ['EARTH / HUMANITY','Intelligence for human progress.'],['ASCENT / EVERYDAY LIFE','More time for the people and goals that matter.'],['ATMOSPHERE / KNOWLEDGE','Explore questions and connect information.'],['ORBIT / CREATION','Turn ideas into progress.'],['BEYOND / COLLECTIVE PURPOSE','Responsible intelligence across work, science and exploration.'],['THE STARS / THE FUTURE','Understand more. Create more. Move forward.']];
let active=null,canvas=null,textures=null,epoch=0,loading=false,seconds=0,lastUi=0,terminal=false;
function trusted(e){return explicitStart(e)}
function blocked(){return motion.matches||connection?.saveData||document.hidden||!isSecureContext}
function say(s){status.textContent=s}
function sync(){prepare.disabled=blocked()||loading||!!textures||terminal;start.hidden=!textures;start.disabled=blocked()||!textures||!!active||terminal;pause.hidden=!active;pause.disabled=!active||seconds>=TOTAL;stop.hidden=!active;stop.disabled=!active;pause.textContent=active?.playing?'Pause':'Resume'}
function dispose(reason,permanent=false){epoch++;if(active)try{active.dispose()}catch{}active=null;canvas=null;slot.replaceChildren();if(permanent)terminal=true;seconds=0;metrics.textContent='Static view. Displayed FPS unverified.';$('chapter').textContent=scenes[0][0];$('chapter-copy').textContent=scenes[0][1];say(reason);sync()}
async function prepareTextures(event){
 if(!trusted(event)||blocked()||textures||loading||terminal)return;
 loading=true;const token=++epoch;say('Preparing existing original conceptual graphics. No rendering started.');sync();
 const names=['planet','sky','ground','cloud','frontier','giant'];
 try{const imgs=await Promise.all(names.map(name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='/assets/cinematic/ai-'+name+'.jpg'})));if(token!==epoch||blocked())return;textures=Object.fromEntries(names.map((name,i)=>[name,imgs[i]]));say('Textures ready. Press Begin to grant fresh explicit motion consent.')}
 catch{say('Textures unavailable. Original still and written journey remain available.')}
 finally{loading=false;sync()}
}
function begin(event){
 if(!trusted(event)||blocked()||!textures||active||terminal)return;
 const token=++epoch;canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');slot.replaceChildren(canvas);
 let first=true;
 try{active=createFlight({canvas,event,mobile:innerWidth<=720,textures,startAt:0,allowReducedMotion:false,onFrame:(t,s)=>{
 if(token!==epoch)return;seconds=t;if(first){first=false;say('Local WebGL2 preview. Hardware identity is a browser-reported QA hint, not independent qualification.')}
 if(t===TOTAL||performance.now()-lastUi>250||first){lastUi=performance.now();const [label,copy]=scenes[Math.min(5,Math.floor(t/7))];$('chapter').textContent=label;$('chapter-copy').textContent=copy;metrics.textContent=s.systems.length+' / 7 graphics systems · '+s.frames+' local frame submissions · '+s.bufferWidth+' × '+s.bufferHeight+' · Displayed FPS unverified.';sync()}
 },onComplete:()=>{if(token!==epoch)return;say('Journey complete. Stop to release GPU resources; displayed FPS remains unverified.');sync()},onFallback:reason=>{if(token!==epoch)return;dispose('Graphics unavailable. Original still remains: '+reason,true)}});active.play();sync()}
 catch(e){dispose('Graphics unavailable. Original still remains available.',true)}
}
prepare.hidden=false;prepare.addEventListener('click',prepareTextures);start.addEventListener('click',begin);
pause.addEventListener('click',event=>{if(!trusted(event)||!active||blocked())return;if(active.playing){active.pause();say('Graphics paused.')}else if(seconds<TOTAL){active.play();say('Local graphics resumed.')}sync()});
stop.addEventListener('click',e=>{if(e.isTrusted===true)dispose('Graphics stopped. Original still restored.')});
function policyChanged(){if(blocked()){dispose('Motion, data or visibility policy requires static view.');}sync()}
motion.addEventListener?.('change',policyChanged);connection?.addEventListener?.('change',policyChanged);document.addEventListener('visibilitychange',policyChanged);window.addEventListener('pagehide',()=>dispose('Leaving page; graphics released.'));
sync();
