'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const {pathToFileURL}=require('node:url');const path=require('node:path');
const {PROFILES}=require('../lib/graphics-capability-contract.cjs');
const load=x=>import(pathToFileURL(path.resolve(__dirname,'../public/graphics',x)).href);
test('4K DPR2 framebuffer obeys per-profile absolute pixel caps',async()=>{
 const {computeRenderSize:f}=await load('adapters/webgl2-scene-renderer.js');
 for(const [name,max] of [['mobile',2073600],['balanced',4147200],['cinematic',8294400]]){const r=f({width:3840,height:2160,dpr:2,budget:PROFILES[name]});assert.equal(r.maxPixels,max);assert.ok(r.width*r.height<=max);assert.ok(Math.abs(r.width/r.height-16/9)<.01);}
});
test('hardware bounds, malformed size, and narrow aspect ratios remain bounded',async()=>{
 const {computeRenderSize:f}=await load('adapters/webgl2-scene-renderer.js');
 for(const [width,height] of [[1e308,1],[1,1e308],[1e9,1],[1,1e9],[NaN,-1],[3840,2160]]){let r=f({width,height,dpr:3,budget:PROFILES.balanced,maxViewport:[1024,768]});assert.ok(r.width>=1&&r.height>=1&&r.width<=1024&&r.height<=768&&r.width*r.height<=r.maxPixels);}
});
test('GTX adapter requests high-performance hint, Design B requests low-power; no hardware proof',async()=>{
 const {createGtxAdapter}=await load('adapters/gtx-webgl2.js'),{createDesignBAdapter}=await load('adapters/design-b-webgl2.js');const prefs=[];const canvas={getContext(_kind,attrs){prefs.push(attrs.powerPreference);return null;}};
 for(const f of [createDesignBAdapter,createGtxAdapter])assert.equal(f({canvas,systemId:'neural-field',environment:'isolated-qa',budget:PROFILES.balanced}).renderer,'static');assert.deepEqual(prefs,['low-power','high-performance']);
});

test('homepage review requires exact isolated host or loopback and explicit opt-in',async()=>{
 const {isGraphicsReviewLocation:f}=await load('homepage-qa-binding.js');
 const make=(url)=>new URL(url);
 assert.equal(f(make('https://ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app/?aa-graphics-qa=1')),true);
 assert.equal(f(make('http://127.0.0.1:4173/?aa-graphics-qa=1')),true);
 for(const u of ['https://www.adastra.global/?aa-graphics-qa=1','https://adastra.global/?aa-graphics-qa=1','https://ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app/','https://ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app:444/?aa-graphics-qa=1','https://ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app/workspace/?aa-graphics-qa=1'])assert.equal(f(make(u)),false);
});
