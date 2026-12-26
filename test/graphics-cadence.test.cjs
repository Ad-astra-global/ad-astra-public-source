'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../qa/final-visual-baseline/site/graphics');
const load=f=>import(pathToFileURL(path.join(root,f)).href);
async function fixture(hz,profile,gap=0){
 const {createWebGL2SceneRenderer}=await load('adapters/webgl2-scene-renderer.js'),{PROFILES}=await load('profile-budgets.js');
 const old={requestAnimationFrame:global.requestAnimationFrame,cancelAnimationFrame:global.cancelAnimationFrame,devicePixelRatio:global.devicePixelRatio};
 let cb,draws=0,clock=0,perCallback=0,maxDraws=0,scheduled=0;
 const gl=new Proxy({NO_ERROR:0,MAX_VIEWPORT_DIMS:1,getParameter:()=>[8192,8192],getError:()=>0,drawArrays(){draws++;perCallback++;}},{
  get(t,k){return k in t?t[k]:()=>true;}
 });
 try{
  global.requestAnimationFrame=f=>{scheduled++;cb=f;return scheduled;};global.cancelAnimationFrame=()=>{cb=null;};global.devicePixelRatio=1;
  const canvas={getContext:()=>gl,getBoundingClientRect:()=>({width:900,height:600}),dataset:{},width:1,height:1};
  const renderer=createWebGL2SceneRenderer({canvas,scene:{system:'neural-field'},budget:PROFILES[profile]});
  renderer.start();
  const tick=t=>{clock=t;assert.ok(cb);const f=cb;cb=null;perCallback=0;f(clock);maxDraws=Math.max(maxDraws,perCallback);};
  for(let i=1;i<=hz;i++)tick(i*1000/hz);
  const before=draws;
  for(let i=hz+1;i<=31*hz;i++)tick(i*1000/hz);
  const rate=(draws-before)/30;
  const prior=draws;tick(clock+gap+1000/hz);assert.ok(draws-prior<=1);assert.equal(maxDraws,1);
  assert.equal(canvas.dataset.firstFrame,'submitted'); // no claim of visible content from a no-op GL stub
  renderer.stop();assert.equal(cb,null);renderer.start();tick(clock+1000/hz);renderer.dispose();assert.equal(cb,null);
  return {hz,profile,rate};
 }finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete global[k];else global[k]=v;}}
}
test('QA WebGL2 preserves target cadence across real monitor refresh rates without GPU proof',async()=>{
 const results=[];
 for(const hz of [60,75,90,99,120,144,165,240])for(const profile of ['balanced','cinematic','mobile']){
  const r=await fixture(hz,profile,5000); const target=profile==='mobile'?30:60;
  assert.ok(Math.abs(r.rate-target)<=.1,JSON.stringify(r));results.push(r);
 }
 console.log(JSON.stringify({classification:'deterministic callback and draw-submission fixture only; not presented FPS or hardware',results}));
});
test('slow callback rate cannot be inflated into a physical performance pass',async()=>{
 const r=await fixture(1,'cinematic',5000);assert.equal(r.rate,1);
});