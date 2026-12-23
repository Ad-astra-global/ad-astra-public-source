'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const vm=require('node:vm');
const root=path.join(__dirname,'..');const pub=path.join(root,'public');
const files=['privacy','terms','accessibility','contact','status'];
const routeEvidence=JSON.parse(fs.readFileSync(path.join(pub,'route-release-evidence.json')));
const cfg=JSON.parse(fs.readFileSync(path.join(root,'vercel.json')));
const manifest=JSON.parse(fs.readFileSync(path.join(pub,'release-manifest.json')));
const home=fs.readFileSync(path.join(pub,'index.html'),'utf8');
test('five review routes exist, are keyboard navigable and explicitly held',()=>{
 for(const name of files){const f=fs.readFileSync(path.join(pub,name,'index.html'),'utf8');assert.match(f,/<html lang="en">/);assert.match(f,/<a class="review-skip" href="#main">Skip to content<\/a>/);assert.match(f,/<main id="main" tabindex="-1"/);assert.match(f,/<h1>/);assert.match(f,/name="robots" content="noindex,follow"/);assert.match(f,new RegExp('rel="canonical" href="https://www\\.adastra\\.global/'+name+'/"'));assert.ok(home.includes(`href="/${name}/"`));assert.equal(routeEvidence.routes.find(x=>x.path===`/${name}/`).decision,'held');assert.ok(routeEvidence.routes.find(x=>x.path===`/${name}/`).gates.independentReview.status==='pending');assert.doesNotMatch(f,/<form|type="email"|cdn\.sanity\.io/i);}
 assert.ok(cfg.headers.some(h=>h.source.includes('(privacy|terms|accessibility|contact|status)')&&h.headers.some(x=>x.key==='X-Robots-Tag'&&x.value.includes('noindex'))));
});
test('canonical production release, checkout and intelligence holds remain intact',()=>{
 assert.equal(manifest.publicLaunchEnabled,false);assert.equal(manifest.engineAvailable,false);assert.equal(manifest.revenueCatalog.checkoutEnabled,false);assert.equal(manifest.revenueCatalog.paymentCollectionEnabled,false);assert.deepEqual(routeEvidence.approvedRoutes,[]);assert.equal(cfg.git.deploymentEnabled,false);
 for(const f of ['workspace','sign-in','account/billing','agent','markets','company','pricing','platform','film','knowledge'])assert.ok(fs.existsSync(path.join(pub,f,'index.html')));
});
async function statusExperiment(response,location={protocol:'https:',hostname:'www.adastra.global',port:''}){let handler,calls=[];const button={disabled:false,addEventListener:(event,fn)=>{assert.equal(event,'click');handler=fn;}};const result={textContent:'Not checked.'};const ctx={document:{getElementById:id=>id==='check-status'?button:result},fetch:async(url,options)=>{calls.push({url,options});return response;},AbortSignal,location};vm.runInNewContext(fs.readFileSync(path.join(pub,'website-status.js'),'utf8'),ctx);assert.equal(calls.length,0);await handler();assert.equal(button.disabled,false);return {message:result.textContent,calls};}
test('status checks only on visitor action, anonymous and without credentials',async()=>{const rec=await statusExperiment({ok:true,json:async()=>({available:false})});assert.match(rec.message,/access is not verified/);assert.equal(rec.calls.length,1);assert.equal(rec.calls[0].url,'/api/status');assert.equal(rec.calls[0].options.credentials,'omit');assert.equal(rec.calls[0].options.cache,'no-store');});
test('only exact protected QA alias may use its same-origin hosting credential',async()=>{
 const success={ok:true,json:async()=>({available:false})};
 const qa={protocol:'https:',hostname:'ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app',port:''};
 for(const [location,mode] of [[qa,'same-origin'],[{...qa,protocol:'http:'},'omit'],[{...qa,port:'444'},'omit'],[{...qa,hostname:qa.hostname+'.example.com'},'omit'],[{...qa,hostname:'adastra.global'},'omit'],[{...qa,hostname:'www.adastra.global'},'omit']]){
  const rec=await statusExperiment(success,location);assert.equal(rec.calls.length,1);const {url,options}=rec.calls[0];assert.equal(url,'/api/status');assert.equal(options.method,'GET');assert.equal(options.credentials,mode);assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');assert.equal(options.headers,undefined);assert.equal(options.body,undefined);assert.match(rec.message,/access is not verified/);
 }
 const denied=await statusExperiment({ok:false},qa);assert.match(denied.message,/No live service is claimed/);
});
test('status failure and apparent availability fail closed; no false service claim',async()=>{for(const response of [{ok:false},{ok:true,json:async()=>({available:true})}]){const rec=await statusExperiment(response);assert.match(rec.message,/could not be verified/);assert.match(rec.message,/No live service is claimed/);}});
test('route evidence covers every actual HTML route and admits none',()=>{
 function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(dir,x.name)):[path.join(dir,x.name)]);}
 const actual=walk(pub).filter(f=>path.basename(f)==='index.html').map(f=>'/'+path.relative(pub,f).replaceAll('\\','/').replace(/index\.html$/,'')).sort();
 const registered=routeEvidence.routes.map(x=>x.path).sort();assert.deepEqual(registered,actual);assert.ok(routeEvidence.routes.every(x=>x.decision==='held'));assert.deepEqual(routeEvidence.approvedRoutes,[]);
});
