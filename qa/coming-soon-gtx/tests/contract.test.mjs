import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {classifyHardware,assertTrustedWebGL2,explicitStart,explicitSessionMotionConsent,initialPolicyMessage} from '../site/graphics/hardware-gate.js';
import {flightPathSample,FLIGHT_KEYS} from '../site/graphics/one-flight.js';
import {PROFILES,adapterAdmission} from '../site/graphics/gtx-runtime-contract.js';
const files=['site/index.html','site/coming-soon.js','site/graphics/one-flight.js'],read=p=>fs.readFileSync(p,'utf8');
test('strict QA device allowlist and software/unknown denial',()=>{for(const [v,r,expected] of [
 ['Google Inc. (NVIDIA)','ANGLE (NVIDIA, NVIDIA GeForce RTX 5070 Direct3D11 vs_5_0 ps_5_0, D3D11)',true],['NVIDIA Corporation','NVIDIA RTX PRO 4500 Blackwell',true],['Google Inc. (Intel)','ANGLE (Intel, Intel Arc 140V GPU, D3D11)',true],
 ['Google Inc. (Google)','ANGLE (Google, Vulkan SwiftShader)',false],['Microsoft','Microsoft Basic Render Driver',false],['NVIDIA','NVIDIA RTX 5070 software renderer',false],['','NVIDIA GeForce RTX 5070',false],['Google Inc.','ANGLE (unknown GPU)',false],['NVIDIA','NVIDIA graphics',false],['AMD','AMD Radeon RX 7900',false],['Apple','Apple M4',false]])assert.equal(classifyHardware(v,r),expected,r)});
test('unmasked hardware identity required before shaders',()=>{assert.throws(()=>assertTrustedWebGL2({getExtension:()=>null}),/unavailable/);assert.throws(()=>assertTrustedWebGL2({getExtension:()=>({UNMASKED_VENDOR_WEBGL:1,UNMASKED_RENDERER_WEBGL:2}),getParameter:i=>i===1?'Google':'SwiftShader'}),/not in/);const fake={getExtension:()=>({UNMASKED_VENDOR_WEBGL:1,UNMASKED_RENDERER_WEBGL:2}),getParameter:i=>i===1?'NVIDIA Corporation':'NVIDIA GeForce RTX 5070'};assert.equal(assertTrustedWebGL2(fake),'NVIDIA GeForce RTX 5070');const s=read(files[2]);assert.ok(s.indexOf('renderer=assertTrustedWebGL2(gl)')<s.indexOf('gl.createShader'));assert.match(s,/if\(!event\?\.isTrusted\|\|!navigator\.userActivation\?\.isActive/);assert.match(s,/gl\.getExtension\('WEBGL_lose_context'\)\?\.loseContext/);});
test('activation and accessibility policies fail closed',()=>{const good={active:true,secure:true,hidden:false,reduce:false,save:false};assert.equal(explicitStart({isTrusted:true},good),true);assert.equal(explicitStart({isTrusted:false},good),false);for(const k of ['active','secure','hidden','reduce','save'])assert.equal(explicitStart({isTrusted:true},{...good,[k]:!good[k]}),false,k)});
test('actual source defines 7 canonical systems and no admission',()=>{const s=read(files[2]);assert.match(s,/const ORDER=\['cosmic-atlas','neural-field','temporal-flow','knowledge-graph','industrial-twin','data-landscape','scientific-field'\]/);assert.equal(PROFILES.cinematic.maxTextureMB,512);assert.equal(adapterAdmission('public-webgl2-journey').productionAuthorized,false);assert.equal(adapterAdmission('SP-02').publicRelease,false);assert.match(s,/displayedFps:null/);});
test('route allowlist: no listed APIs, account, checkout or artifacts',()=>{const j=JSON.parse(read('site/vercel.json'));const match=(url,m)=>j.routes.find(r=>new RegExp(r.src).test(url)&&(!r.methods||r.methods.includes(m)));for(const p of ['/', '/style.css','/coming-soon.js','/graphics/one-flight.js','/assets/journey/scene-3-wide.webp','/fonts/SpaceGrotesk_400Regular.ttf'])for(const m of ['GET','HEAD'])assert.notEqual(match(p,m).status,404,p);for(const p of ['/api/ask','/workspace/','/checkout','/sign-in','/vercel.json','/index.html','/assets/score.wav','/graphics/nope.js','/STYLE.CSS','/assets/arrival.png','/assets/journey/scene-8-wide.webp'])for(const m of ['GET','HEAD'])assert.equal(match(p,m).status,404,p);for(const m of ['POST','PUT','PATCH','DELETE','OPTIONS'])assert.equal(match('/',m).status,404);assert.match(j.routes[0].headers['Content-Security-Policy'],/connect-src 'none'/);assert.match(j.routes[0].headers['Content-Security-Policy'],/script-src 'self'/);});
test('holding copy and private, no account/checkout/form/music/script-network claims',()=>{const s=read(files[0]),js=read(files[1]);assert.match(s,/Services not yet live/);assert.match(s,/independent intelligence company/);assert.match(s,/COMING SOON/);assert.match(s,/noindex,nofollow,noarchive/);assert.match(s,/Display(?:ed)? FPS unverified/i);assert.doesNotMatch(s,/<form|<input|<audio|href="\/(?:account|checkout|workspace|sign-in)/i);assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|navigator\.gpu\.requestAdapter/);assert.match(js,/document\.addEventListener\('visibilitychange',policyChanged\)/);assert.match(js,/pagehide/);});

test('one full-screen scene and genuine continuous orbital compositing',()=>{const h=read('site/index.html'),css=read('site/style.css'),js=read('site/coming-soon.js'),s=read('site/graphics/one-flight.js');assert.equal((h.match(/<main\b/g)||[]).length,1);assert.doesNotMatch(h,/<section\b/i);assert.equal((h.match(/id="gpu-slot"/g)||[]).length,1);assert.match(h,/<details id="transcript">/);assert.match(css,/min-height:100svh/);assert.match(css,/transition:opacity 700ms ease/);assert.match(js,/const n=Math.min\(6,Math.round\(t\/7\)\)/);assert.match(js,/setChapter\(t\)/);assert.match(s,/flightPathSample\(p\)/);assert.match(s,/groundTexture=bindTexture\(textures\?\.arrival,false\)/);assert.match(s,/neuralLight/);assert.match(s,/uniforms\.imageA,0/);assert.match(s,/uniforms\.imageB,1/);assert.match(s,/displayedFps:null/);assert.equal(adapterAdmission('public-webgl2-journey').productionAuthorized,false);});

test('reduced motion remains default; separate in-session consent requires genuine activation and secure visible no-save-data policy',()=>{const c={active:true,secure:true,hidden:false,reduce:true,save:false};assert.equal(explicitStart({isTrusted:true},c),false);assert.equal(explicitSessionMotionConsent({isTrusted:true},c),true);assert.equal(explicitSessionMotionConsent({isTrusted:false},c),false);for(const k of ['active','secure','hidden','reduce','save'])assert.equal(explicitSessionMotionConsent({isTrusted:true},{...c,[k]:!c[k]}),false,k);const js=read('site/coming-soon.js');assert.match(js,/sessionMotionConsent=false/);assert.match(js,/explicitSessionMotionConsent\(event\)/);assert.match(js,/allowReducedMotion:sessionMotionConsent/);assert.match(js,/function policyChanged\(\)\{sessionMotionConsent=false/);assert.doesNotMatch(js,/localStorage|sessionStorage/);});

test('seven environment keyframes are continuous, bounded and begin on exact arrival',()=>{assert.equal(FLIGHT_KEYS.length,7);assert.equal(flightPathSample(0).a,'arrival');assert.equal(flightPathSample(0).mix,0);assert.equal(flightPathSample(1).b,'frontier');assert.equal(flightPathSample(1).mix,1);for(let i=1;i<FLIGHT_KEYS.length-1;i++){const k=FLIGHT_KEYS[i],left=flightPathSample(k.at-1e-6),right=flightPathSample(k.at+1e-6);assert.equal(left.b,k.name);assert.equal(right.a,k.name);assert.ok(1-left.mix<1e-7);assert.ok(right.mix<1e-7);}for(let i=0;i<=10000;i++){const s=flightPathSample(i/10000);assert.ok(s.mix>=0&&s.mix<=1);assert.notEqual(s.a,s.b);}assert.throws(()=>flightPathSample(NaN),/INVALID_FLIGHT_PROGRESS/);});
test('real GPU blend uses two active samplers, seven existing system meshes, no public admissions',()=>{const code=read('site/graphics/one-flight.js');assert.match(code,/gl\.drawArrays\(gl\.TRIANGLES,0,3\)/);assert.match(code,/buildRealismMesh/);assert.match(code,/neuralLight/);assert.match(code,/smoothstep/);assert.match(code,/displayedFps:null/);assert.equal(adapterAdmission('public-webgl2-journey').productionAuthorized,false);assert.match(read('site/coming-soon.js'),/arrival-hero/);assert.doesNotMatch(read('site/coming-soon.js'),/fetch\(|XMLHttpRequest|WebSocket/);});
import {sampleUniversalField,CHANNELS,GROUPS} from '../site/graphics/universal-field.js';
test('all 36 creative channels contribute independently to six bounded shared uniforms',()=>{
 const active=Array(CHANNELS).fill(true), base=sampleUniversalField(.53,active);
 assert.equal(CHANNELS,36);assert.equal(GROUPS,6);assert.equal(base.groups.length,6);
 for(let i=0;i<CHANNELS;i++){const a=[...active];a[i]=false;const v=sampleUniversalField(.53,a);assert.ok(base.groups[Math.floor(i/6)]>v.groups[Math.floor(i/6)]);for(let j=0;j<6;j++)if(j!==Math.floor(i/6))assert.equal(v.groups[j],base.groups[j]);}
 assert.deepEqual(sampleUniversalField(.5,Array(CHANNELS).fill(false)).groups,[0,0,0,0,0,0]);
 assert.deepEqual(sampleUniversalField(0).groups,[0,0,0,0,0,0]);
 assert.equal(base.productionAdmitted,false);
});
test('continuous field across every sample, no discontinuities, bad input fails',()=>{
 let prev=sampleUniversalField(0).groups;
 for(let i=1;i<=10000;i++){const a=sampleUniversalField(i/10000).groups;assert.ok(a.every((x,j)=>Number.isFinite(x)&&x>=0&&x<=1&&Math.abs(x-prev[j])<.003));prev=a}
 for(const x of [NaN,Infinity,null,'0'])assert.throws(()=>sampleUniversalField(x));
 assert.throws(()=>sampleUniversalField(.3,[true]));
});
test('actual GPU uniforms consumed in one cinematic pass, private data isolated',()=>{
 const s=read('site/graphics/one-flight.js'),v=read('site/graphics/universal-field.js'),config=JSON.parse(read('site/vercel.json'));
 assert.match(s,/human=sampleUniversalField\(p\)/);assert.match(s,/uniform3fv\(uniforms.humanA,human.groups.slice\(0,3\)\)/);assert.match(s,/uniform3fv\(uniforms.humanB,human.groups.slice\(3,6\)\)/);
 for(const k of ['humanA.x','humanA.y','humanA.z','humanB.x','humanB.y','humanB.z'])assert.ok(s.includes(k));
 assert.match(s,/col\+=universalField\(p,t\)/);
 assert.doesNotMatch(v,/fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|case-intake|private-creative-provenance/);
 const match=(route)=>config.routes.find(r=>new RegExp(r.src).test(route)&&(!r.methods||r.methods.includes('GET')));
 assert.equal(match('/private-creative-provenance.json').status,404);assert.notEqual(match('/graphics/universal-field.js').status,404);
 assert.equal(adapterAdmission('public-webgl2-journey').productionAuthorized,false);
});
import {sampleHumanSpark} from '../site/graphics/universal-field.js';
import {scenes} from '../site/humanity-narrative.js';
test('today, building, tomorrow narrative has seven concrete human-centered chapters',()=>{
 assert.equal(scenes.length,7);assert.deepEqual(scenes.map(s=>s[0].split(' / ')[0]),['TODAY','TODAY','BUILDING','BUILDING','BUILDING','TOMORROW','TOMORROW']);
 const h=read('site/index.html');for(const chapter of scenes)for(const text of chapter)assert.ok(h.replaceAll('&amp;','&').includes(text)||chapter[0]===text&&h.includes(text.split(' / ')[0]),text);
 assert.equal(scenes[0][1],'Intelligence for humanity.');
 assert.match(scenes[0][3],/learning, personal decisions/);assert.match(scenes[1][3],/healthcare, life sciences/);assert.match(scenes[2][3],/energy, utilities and grids/);assert.match(scenes[3][3],/manufacturing, materials/);assert.match(scenes[4][3],/logistics, ports/);assert.match(scenes[5][3],/cybersecurity, public services/);assert.match(scenes[6][3],/Scientific discovery, Earth observation/);
 assert.match(h,/goals and capabilities under development, not currently available products or proven impacts/);
 assert.match(read('site/coming-soon.js'),/\$\('mission'\).textContent=mission/);
});
test('one human spark continues across all seven environments and respects mobile composition',()=>{
 for(const mobile of [false,true]){
 let prev=sampleHumanSpark(0,mobile);
 assert.equal(prev.strength,0);
 for(let i=1;i<=10000;i++){let a=sampleHumanSpark(i/10000,mobile);assert.ok(a.x>.20&&a.x<.82&&a.y>.2&&a.y<.5&&a.strength>=0&&a.strength<=1);assert.ok(Math.abs(a.x-prev.x)<.001&&Math.abs(a.y-prev.y)<.001&&Math.abs(a.strength-prev.strength)<.01);prev=a}
 }
 assert.throws(()=>sampleHumanSpark(NaN));
 const s=read('site/graphics/one-flight.js');assert.match(s,/spark=sampleHumanSpark\(p,mobile\)/);assert.match(s,/gl.uniform2f\(uniforms.sparkPosition,spark.x,spark.y\)/);assert.match(s,/col\+=humanSpark\(p\)/);assert.match(s,/displayedFps:null/);
});

test('save-data, hidden or insecure view never promises an unavailable motion override',()=>{
 const safe={secure:true,hidden:false,reduce:true,save:false};
 assert.match(initialPolicyMessage(safe),/enable cinematic motion/);
 for(const reduce of [true,false]){
  const result=initialPolicyMessage({...safe,save:true,reduce});
  assert.match(result,/Data saver is on/);assert.doesNotMatch(result,/enable/);
 }
 for(const x of [{...safe,hidden:true},{...safe,secure:false}])assert.doesNotMatch(initialPolicyMessage(x),/enable/);
 assert.equal(initialPolicyMessage({...safe,reduce:false}),null);
 const js=read('site/coming-soon.js');assert.match(js,/const guidance=initialPolicyMessage/);
 assert.match(js,/motionConsentButton.hidden=.*connection\?\.saveData/);
});

import crypto from 'node:crypto';
test('exact seven-scene artwork provenance and responsive allowlist',()=>{const p=JSON.parse(read('evidence/journey-artwork.json'));const map=p.market_coverage.flat();assert.equal(map.length,33);assert.equal(new Set(map).size,33);assert.equal(p.assets.length,8);assert.equal(p.all_native_uhd,false);assert.equal(p.asset_ownership_independently_verified,false);const config=JSON.parse(read('site/vercel.json'));const match=(route,method)=>config.routes.find(r=>new RegExp(r.src).test(route)&&(!r.methods||r.methods.includes(method)));for(const a of p.assets){assert.equal(a.native_width,1672);assert.equal(a.native_height,941);for(const k of ['wide','portrait']){const f=a[k],b=fs.readFileSync('site/'+f.path);assert.equal(b.length,f.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256);for(const m of ['GET','HEAD'])assert.notEqual(match('/'+f.path,m).status,404);}}assert.equal(match('/evidence/journey-artwork.json','GET').status,404);const j=read('site/coming-soon.js');assert.match(j,/if\(!connection\?\.saveData\)\{setPoster\(stillImages\[n\]\);\}else\{setPoster\(HERO\);\}/);});


test('company-facing narrative is unboxed; technical receipts remain nonvisual',()=>{
 const h=read('site/index.html'),css=read('site/style.css');
 for(const scene of scenes)assert.match(scene[2],/^Ad Astra /);
 assert.match(h,/<p class="qa" id="metrics" hidden aria-hidden="true">/);
 assert.match(h,/<p id="status" class="sr-only" role="status" aria-live="polite">/);
 assert.doesNotMatch(h,/Private seven-chapter Aerospace GTX qualification candidate|36 Command adapter admissions/);
 assert.match(css,/\.transcript\{position:static;[^}]+background:none;border:0;box-shadow:none/);
 assert.match(css,/Company-facing cinematic copy/);
 assert.match(css,/border:0;border-bottom:1px solid currentColor;background:transparent/);
 assert.equal(adapterAdmission('public-webgl2-journey').productionAuthorized,false);
});
test('bounded GPU liquid feedback is budgeted, sampled in the existing shader, and fails closed',()=>{const s=read('site/graphics/one-flight.js');assert.match(s,/liquidBytes=liquidWidth\*liquidHeight\*8/);assert.match(s,/liquidWidth=compact\?128:256,liquidHeight=compact\?72:144/);assert.match(s,/const next=1-liquidRead/);assert.match(s,/gl\.bindTexture\(gl\.TEXTURE_2D,liquidTextures\[liquidRead\]\)/);assert.match(s,/renderTargetBytes:targetBytes\+liquidBytes,drawCalls:2\+meshes\.length/);assert.match(s,/renderTargetBytes:comp\.bytes\+liquidBytes/);assert.match(s,/gl\.deleteFramebuffer\(f\)/);assert.match(s,/framebuffer incomplete/);assert.match(s,/liquidHistory/);assert.match(s,/displayedFps:null/);const inv=JSON.parse(read('evidence/artifact-inventory.json'));assert.equal(inv.publicRelease,false);assert.equal(inv.productionAuthorized,false);assert.equal(inv.graphicsAdaptersAdmitted,0);assert.equal(inv.commandAdaptersAdmitted,0);for(const f of inv.files){const b=fs.readFileSync(f.path);assert.equal(b.length,f.size);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256);}assert.equal(crypto.createHash('sha256').update(JSON.stringify(inv.files)).digest('hex'),inv.orderedServedFilesSha256);});
