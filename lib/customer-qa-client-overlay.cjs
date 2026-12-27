'use strict';
const assert = require('node:assert/strict');
const {createHash}=require('node:crypto');
const TEAM='team_IfWG0oxCyAGP7Cg86T6aWFqX';
const PROJECT='prj_FX8QO3TIqUNAfFR4enz0bALmjeg1';
const ENVIRONMENT='env_0x8C2QZ9rXRQprnTl97kRn71qEg1';
const QA_SLUG='isolated-qa';
const PROD_FAPI='https://clerk.adastra.global';
// Independent binding intentionally absent. This source artifact must never
// select a real Clerk development key or activate a build/run by itself.
const ADMITTED_CUSTOMER_QA_CLIENT = null;
const ACTIVE=['public/sign-in/index.html','public/workspace/index.html'];
const LEGACY='public/platform/index.html', BILLING='public/account/billing/index.html';
const AUTH_HTML=new Set([...ACTIVE,LEGACY,BILLING]);
function validateBinding(binding,publishableKey){
 assert.ok(binding && typeof binding==='object','Customer QA identity is not admitted');
 assert.equal(binding.teamId,TEAM);
 assert.equal(binding.projectId,PROJECT);
 assert.equal(binding.environmentId,ENVIRONMENT);
 assert.equal(binding.environment,QA_SLUG);
 assert.equal(binding.target,'preview');
 assert.match(binding.issuer,/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.clerk\.accounts\.dev$/);
 assert.match(binding.generatedHost,/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/);
 assert.equal(binding.audience,'ad-astra-workspace-staging');
 assert.equal(binding.canExecute,false);
 assert.equal(binding.paymentEnabled,false);
 assert.equal(binding.providerEnabled,false);
 assert.match(publishableKey,/^pk_test_[A-Za-z0-9+/]+={0,2}$/);
 const encoded=publishableKey.slice(8);
 const decoded=Buffer.from(encoded,'base64');
 assert.equal(decoded.toString('base64').replace(/=+$/,''),encoded.replace(/=+$/,''),'Invalid publishable key encoding');
 assert.equal(decoded.toString('utf8'),new URL(binding.issuer).hostname+'$','Development key issuer mismatch');
 assert.equal(createHash('sha256').update(publishableKey).digest('hex'),binding.publishableKeySha256,'Unapproved development key');
 return binding.issuer;
}
function simplePage(title,body,path,script=''){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://www.adastra.global'+path+'"><title>'+title+' | Ad Astra isolated QA</title>'+script+'</head><body><main><h1>'+title+'</h1><p>'+body+'</p><p><a href="/workspace/">Return to workspace</a></p></main></body></html>\n';
}
// Pure transformer for private qualification; no process env changes, writes or
// network. Caller supplies the complete exact public HTML/JS manifest; partial
// trees or new unclassified Clerk entrypoints fail closed.
function prepareStatusOnlyOverlay(files,expectedPaths,vercelConfig,binding,publishableKey){
 const issuer=validateBinding(binding,publishableKey);
 assert.ok(files instanceof Map && Array.isArray(expectedPaths));
 assert.deepEqual([...files.keys()].sort(),[...expectedPaths].sort(),'Incomplete exact HTML and JavaScript census');
 assert.equal(new Set(expectedPaths).size,expectedPaths.length,'Duplicate paths');
 const activeKeys=new Set();
 const output=new Map(files);
 for(const [p,source] of files){
  assert.match(p,/^public\/[a-zA-Z0-9_./-]+\.(html|js)$/);
  assert.ok(!p.split('/').includes('..')&&typeof source==='string');
  if(/pk_live_|data-clerk-publishable-key|clerk\.adastra\.global/.test(source)){
   assert.ok(AUTH_HTML.has(p),'Unexpected production authentication surface: '+p);
   const count=(source.match(/data-clerk-publishable-key="pk_live_[A-Za-z0-9+/=]+"/g)||[]).length;
   assert.equal(count,1,'Unexpected authentication key count: '+p);
   activeKeys.add(p);
   if(ACTIVE.includes(p)){
    const changed=source.replace(/data-clerk-publishable-key="pk_live_[A-Za-z0-9+/=]+"/,'data-clerk-publishable-key="'+publishableKey+'"');
    assert.ok(!/pk_live_|clerk\.adastra\.global/.test(changed));
    output.set(p,changed);
   }
  }
 }
 assert.deepEqual([...activeKeys].sort(),[...AUTH_HTML].sort(),'Incomplete authentication surface inventory');
 output.set(LEGACY,simplePage('Workspace','Protected status-only workspace; no customer execution.','/platform/','<script defer src="/platform/app.js"></script>'));
 output.set(BILLING,simplePage('Billing unavailable','Billing, account linking, checkout and payments are disabled in isolated customer-status QA.','/account/billing/'));
 for(const [p,source] of output){
  assert.ok(!/pk_live_|clerk\.adastra\.global/.test(source),'Production Clerk reference remains in '+p);
  const keys=source.match(/data-clerk-publishable-key=/g)||[];
  assert.equal(keys.length,ACTIVE.includes(p)?1:0,'Unexpected SDK key in '+p);
 }
 const config=structuredClone(vercelConfig);
 assert.equal(config.git?.deploymentEnabled,false,'Git build hold must remain');
 const globalRules=config.headers.filter(r=>r.source==='/(.*)');
 assert.equal(globalRules.length,1);
 const csp=globalRules[0].headers.filter(h=>h.key.toLowerCase()==='content-security-policy');
 assert.equal(csp.length,1);
 const dirs=csp[0].value.split(';').map(x=>x.trim().split(/\s+/));
 for(const name of ['script-src','connect-src','frame-src']){
  const entries=dirs.filter(x=>x[0]===name);assert.equal(entries.length,1);
  const tokens=entries[0];assert.equal(tokens.filter(x=>x===PROD_FAPI).length,1,'Unexpected production FAPI CSP');
  tokens[tokens.indexOf(PROD_FAPI)]=issuer;
 }
 csp[0].value=dirs.map(x=>x.join(' ')).join('; ');
 for(const directive of dirs){
  for(let i=1;i<directive.length;i++){
   const token=directive[i];
   let parsed;
   try{
    parsed=new URL(token);
   }catch{
    // Non-URL CSP source expressions (for example: 'self', 'none') are expected.
    continue;
   }
   assert.notEqual(parsed.origin,PROD_FAPI,'Production Clerk reference remains in CSP');
  }
 }
 // No wildcard or unsafe-eval is added. Actual development SDK CSP behavior
 // remains subject to witnessed hosted acceptance (including challenge paths).
 globalRules[0].headers.push({key:'X-Robots-Tag',value:'noindex, nofollow'});
 return {files:output,vercelConfig:config,scope:'protected-status-only',canExecute:false};
}
function prepareAdmittedCustomerQaOverlay(files,expectedPaths,config,key){
 if(ADMITTED_CUSTOMER_QA_CLIENT===null)throw Error('CUSTOMER_QA_CLIENT_NOT_ADMITTED');
 return prepareStatusOnlyOverlay(files,expectedPaths,config,ADMITTED_CUSTOMER_QA_CLIENT,key);
}
module.exports={prepareStatusOnlyOverlay,prepareAdmittedCustomerQaOverlay};
