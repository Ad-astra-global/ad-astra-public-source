'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
test('root and compatibility route share identical uninterrupted graphics and all real navigation',()=>{const home=read('public/index.html'),journey=read('public/journey/index.html');assert.equal(home,journey);assert.match(home,/Begin the Earth-to-stars journey/);assert.match(home,/rel="canonical" href="https:\/\/www\.adastra\.global\/"/);assert.match(home,/name="robots" content="noindex,follow"/);assert.doesNotMatch(home,/<(?:section|iframe|form)\b/i);assert.match(home,/Advancing Intelligence\. Serving Humanity\./);assert.match(home,/Intelligence for<br><span>Everyday Life\./);for(const r of ['/products/','/markets/','/life/','/pricing/','/workspace/','/company/','/privacy/','/terms/','/accessibility/','/contact/','/status/']){assert.ok(home.includes('href="'+r+'"'),r);assert.ok(fs.existsSync(path.join(root,'public',r,'index.html')),r)}});
test('all exact copied source and asset bytes have an immutable digest in the local manifest',()=>{
 const m=json('docs/stellar-frontier-source-integration.json');assert.equal(m.productionAdmission,false);
 for(const key of ['independentAssetRightsAcceptance','independentAcceptance','hostedAcceptance'])assert.equal(m[key],null);
 for(const item of m.files){const raw=fs.readFileSync(path.join(root,item.path));const canonical=/\.(js|html|css|txt|vtt)$/.test(item.path)?Buffer.from(raw.toString('utf8').replace(/\r\n/g,'\n')):raw;assert.equal(crypto.createHash('sha256').update(canonical).digest('hex'),item.sha256,item.path);}
});
test('graphics route is held; the commercial and production flags remain fail-closed',()=>{
 const e=json('public/route-release-evidence.json'),m=json('public/release-manifest.json'),c=json('config/edestra-graphics-integration.json'),v=json('vercel.json');
 assert.deepEqual(e.approvedRoutes,[]);const r=e.routes.find(x=>x.path==='/journey/');assert.equal(r.decision,'held');
 for(const g of e.requiredRouteGates)assert.deepEqual(r.gates[g],{status:'pending',evidenceRef:null});
 assert.equal(m.publicLaunchEnabled,false);assert.equal(m.engineAvailable,false);assert.equal(c.publicPromotion,false);assert.equal(c.customerActivation,false);assert.equal(c.liveBilling,false);assert.equal(c.continuousJourney.route,'/');assert.equal(c.continuousJourney.compatibilityRoute,'/journey/');assert.equal(c.continuousJourney.sourceSystems.length,7);assert.equal(c.continuousJourney.productionAdmission,false);assert.equal(v.git.deploymentEnabled,false);
});
