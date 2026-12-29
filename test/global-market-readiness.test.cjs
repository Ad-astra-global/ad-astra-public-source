'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','public');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'markets','launch-readiness.json'),'utf8'));
const routeEvidence=JSON.parse(fs.readFileSync(path.join(root,'route-release-evidence.json'),'utf8'));
const marketDirectory=fs.readFileSync(path.join(root,'markets','index.html'),'utf8');
const all=['consumer-personal-ai','education-learning','business-professional-services','creative-media','science-research','digital-commerce','healthcare-providers','health-insurance','life-sciences-biotech','finance-banking','capital-markets','insurance-reinsurance','renewables-solar','utilities-grid-storage','oil-gas-nuclear','manufacturing-heavy-industry','mining-critical-materials','chemicals-advanced-materials','logistics-supply-chain','maritime-ports-shipping','aviation-airports','rail-transit-automotive','agriculture-food','water-waste-climate','telecom-digital-infrastructure','cybersecurity','government-public','defense-national-security','legal-compliance','real-estate-construction','travel-hospitality','space-aerospace','robotics-autonomy'].map(x=>'/markets/'+x+'/');
function verifyManifest(value){
 assert.equal(value.schema,'ad-astra-global-market-readiness/v1');
 for(const k of ['publicationApproved','globalAvailability','customerProvisioning','checkoutEnabled'])assert.equal(value[k],false,k);
 assert.equal(value.markets.length,33);assert.deepEqual(value.markets.map(r=>r.path).sort(),all.slice().sort());
 assert.equal(new Set(value.markets.map(r=>r.key)).size,33);
 for(const r of value.markets){ assert.equal(r.capabilityState,'held-not-live');assert.equal(r.indexingApproved,false);assert.equal(r.launchApproved,false);assert.equal(r.customerAvailable,false);assert.equal(r.billingEnabled,false);assert.deepEqual(r.approvedRegions,[]);assert.equal(r.marketCategoryOnly,r.key==='defense_national_security'); }
}
test('33 first-class exact paths, unique keys, explicit empty regional and commercial admission',()=>verifyManifest(manifest));
test('manifest mutation cannot silently mark launch, checkout, customer provision, region, individual market or defense offering admitted',()=>{
 for(const key of ['publicationApproved','globalAvailability','customerProvisioning','checkoutEnabled']){const d=structuredClone(manifest);d[key]=true;assert.throws(()=>verifyManifest(d))}
 for(const mutation of [d=>d.markets[0].approvedRegions=['US-CA'],d=>d.markets[0].billingEnabled=true,d=>d.markets[0].capabilityState='live',d=>d.markets[0].launchApproved=true,d=>d.markets[0].customerAvailable=true,d=>d.markets[0].path='/api/',d=>d.markets[0].key=d.markets[1].key,d=>d.markets.find(x=>x.key==='defense_national_security').marketCategoryOnly=false]){
  const d=structuredClone(manifest);mutation(d);assert.throws(()=>verifyManifest(d));
 }
});
test('all routes have source bytes, exact directory navigation and held independent acceptance evidence',()=>{
 const entries=new Map(routeEvidence.routes.map(r=>[r.path,r]));
 assert.equal(entries.size,routeEvidence.routes.length);
 assert.deepEqual(routeEvidence.approvedRoutes,[]);
 assert.equal(routeEvidence.customerProductLaunchEnabled,false);assert.equal(routeEvidence.availabilityClaims.globalAvailability,false);assert.deepEqual(routeEvidence.availabilityClaims.approvedRegions,[]);
 for(const r of manifest.markets){
  const file=path.join(root,r.path,'index.html');assert.ok(fs.existsSync(file),r.path);
  assert.ok(marketDirectory.includes('href="'+r.path+'"'),r.path+' missing directory link');
  const ev=entries.get(r.path);assert.ok(ev,r.path);assert.equal(ev.decision,'held');
  for(const gate of routeEvidence.requiredRouteGates){assert.equal(ev.gates[gate].status,'pending');assert.equal(ev.gates[gate].evidenceRef,null)}
 }
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.equal((sitemap.match(/<loc>/g)||[]).length,0);
});
for(const r of manifest.markets.filter(x=>x.routeState==='qa-source-draft'))test('new held static route '+r.path,()=>{
 const html=fs.readFileSync(path.join(root,r.path,'index.html'),'utf8');
 assert.ok(html.includes('rel="canonical" href="https://www.adastra.global'+r.path+'"'));
 assert.ok(html.includes('name="robots" content="noindex,follow"'));
 assert.ok(html.includes('data-market-status="held-not-live"')&&html.includes('No approved regional availability')&&html.includes('No customer data, enrollment, payment, or live intelligence service'));
 assert.ok(!/<(?:script|form|input|iframe|video|audio|object)\b|(?:fetch\(|window\.location|onclick=)/i.test(html));
 assert.ok(!/href="(?:https?:|mailto:|javascript:)|\b(?:src|action)="(?:https?:|\/api\/)/i.test(html.replace(/<link rel="canonical"[^>]*>/,'')));
 if(r.marketCategoryOnly)assert.ok(html.includes('Taxonomy classification only')&&html.includes('No products, operations, procurement'));
});
