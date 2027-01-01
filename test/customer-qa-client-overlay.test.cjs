'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const {test}=require('node:test');const assert=require('node:assert/strict');
const {prepareStatusOnlyOverlay,prepareAdmittedCustomerQaOverlay}=require('../lib/customer-qa-client-overlay.cjs');
const root=path.join(__dirname,'..');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const files=new Map(walk(path.join(root,'public')).filter(p=>/\.(html|js)$/.test(p)).map(p=>[path.relative(root,p).split(path.sep).join('/'),fs.readFileSync(p,'utf8')]));
const paths=[...files.keys()];const config=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
const issuer='https://synthetic-fixture.clerk.accounts.dev';
const key='pk_test_'+Buffer.from(new URL(issuer).hostname+'$').toString('base64');
const hash=createHash('sha256').update(key).digest('hex');
const bind={teamId:'team_IfWG0oxCyAGP7Cg86T6aWFqX',projectId:'prj_FX8QO3TIqUNAfFR4enz0bALmjeg1',environmentId:'env_0x8C2QZ9rXRQprnTl97kRn71qEg1',environment:'isolated-qa',target:'preview',issuer,generatedHost:'synthetic-fixture.vercel.app',audience:'ad-astra-workspace-staging',canExecute:false,paymentEnabled:false,providerEnabled:false,publishableKeySha256:hash};
const render=(b=bind,k=key,f=files,p=paths,c=config)=>prepareStatusOnlyOverlay(f,p,c,b,k);
test('actual source authority remains null, no deployment or write',()=>assert.throws(()=>prepareAdmittedCustomerQaOverlay(files,paths,config,key),/NOT_ADMITTED/));
test('synthetic development key replaces only sign-in and workspace; all other identities held',()=>{
 const o=render();assert.equal(o.canExecute,false);assert.equal(o.scope,'protected-status-only');
 for(const p of ['public/sign-in/index.html','public/workspace/index.html'])assert.ok(o.files.get(p).includes('data-clerk-publishable-key="'+key+'"'));
 for(const p of ['public/platform/index.html','public/account/billing/index.html'])assert.doesNotMatch(o.files.get(p),/data-clerk|<form|billing-password|stripe\.com/);
 for(const [p,s] of o.files)assert.doesNotMatch(s,/pk_live_|clerk\.adastra\.global/);
 assert.equal(o.files.get('public/index.html'),files.get('public/index.html'));
 assert.equal(o.vercelConfig.git.deploymentEnabled,false);
 const cspDirectives=(cfg)=>{
  const headers=cfg.headers.filter(r=>r.source==='/(.*)').flatMap(r=>r.headers)
   .filter(h=>h.key.toLowerCase()==='content-security-policy');
  assert.equal(headers.length,1);
  const directives=headers[0].value.split(';').map(x=>x.trim()).filter(Boolean)
   .map(x=>x.split(/\s+/));
  assert.equal(new Set(directives.map(x=>x[0])).size,directives.length);
  return directives;
 };
 const before=cspDirectives(config),after=cspDirectives(o.vercelConfig);
 const productionOrigin='https://clerk.adastra.global';
 const tokenOrigin=(token)=>{try{return new URL(token).origin;}catch{return null;}};
 const expected=before.map(([name,...tokens])=>{
  if(!['script-src','connect-src','frame-src'].includes(name))return [name,...tokens];
  assert.equal(tokens.filter(token=>tokenOrigin(token)===productionOrigin).length,1);
  return [name,...tokens.map(token=>tokenOrigin(token)===productionOrigin?issuer:token)];
 });
 assert.deepEqual(after,expected);
 for(const name of ['script-src','connect-src','frame-src']){
  const tokens=after.find(row=>row[0]===name).slice(1);
  assert.equal(tokens.filter(token=>token===issuer).length,1);
  assert.ok(!tokens.some(token=>tokenOrigin(token)===productionOrigin));
 }
 assert.doesNotMatch(JSON.stringify(o.vercelConfig),/unsafe-eval|\*\.clerk\.accounts\.dev/);
 assert.equal(o.vercelConfig.outputDirectory,config.outputDirectory);
});
for(const [name,b,k] of [
 ['wrong owner',{...bind,teamId:'foreign'},key],['wrong project',{...bind,projectId:'foreign'},key],
 ['wrong env',{...bind,environmentId:'foreign'},key],['production target',{...bind,target:'production'},key],
 ['wrong issuer',{...bind,issuer:'https://other.clerk.accounts.dev'},key],['production issuer',{...bind,issuer:'https://clerk.adastra.global'},key],
 ['foreign host',{...bind,generatedHost:'www.adastra.global'},key],['wrong audience',{...bind,audience:'production'},key],
 ['enabled execution',{...bind,canExecute:true},key],['enabled checkout',{...bind,paymentEnabled:true},key],
 ['enabled provider',{...bind,providerEnabled:true},key],['unapproved key hash',{...bind,publishableKeySha256:'0'.repeat(64)},key],
 ['live key',bind,'pk_live_'+key.slice(8)],['malformed key',bind,'pk_test_!!!!'],
 ['key from other issuer',bind,'pk_test_'+Buffer.from('other.clerk.accounts.dev$').toString('base64')]]){
 test('denies '+name,()=>assert.throws(()=>render(b,k)));
}
test('denies incomplete census or an additional unclassified auth page',()=>{
 const incomplete=new Map(files);incomplete.delete('public/sign-in/index.html');
 assert.throws(()=>render(bind,key,incomplete,paths));
 const unknown=new Map(files);unknown.set('public/unclassified.html',files.get('public/sign-in/index.html'));
 assert.throws(()=>render(bind,key,unknown,[...paths,'public/unclassified.html']));
});
test('denies altered CSP or Git build hold',()=>{
 const other=structuredClone(config);other.git.deploymentEnabled=true;assert.throws(()=>render(bind,key,files,paths,other));
 const another=structuredClone(config);const h=another.headers[0].headers.find(x=>x.key==='Content-Security-Policy');h.value=h.value.replace('https://clerk.adastra.global','https://other.example');
 assert.throws(()=>render(bind,key,files,paths,another));
});
test('denies production Clerk URLs retained in any other CSP directive',()=>{
 for(const token of ['https://clerk.adastra.global','https://clerk.adastra.global/v1','https://CLERK.ADASTRA.GLOBAL:443/v1']){
  const injected=structuredClone(config);
  const csp=injected.headers[0].headers.find(x=>x.key==='Content-Security-Policy');
  csp.value=csp.value.replace("style-src 'self'","style-src 'self' "+token);
  assert.throws(()=>render(bind,key,files,paths,injected),/Production Clerk reference remains in CSP/);
 }
});
test('sign-in return preserves only allowed product or validated session; no tenant authorization',()=>{
 const context={window:{},URL,location:{origin:'https://synthetic-fixture.vercel.app'}};
 vm.runInNewContext(files.get('public/auth-navigation.js'),context);const safe=context.window.adAstraReturnPath;
 for(const product of ['day','learn','career'])assert.equal(safe('/workspace/?product='+product+'&tenantId=foreign'),'/workspace/?product='+product);
 for(const input of ['constructor','__proto__','https://other.example','unknown'])assert.equal(safe('/workspace/?product='+encodeURIComponent(input)),'/workspace/');
 assert.equal(safe('https://other.example/workspace/?product=day'),'/workspace/');
 assert.equal(safe('/workspace/?session=8b663246-4f14-4b40-a96f-d5408df922b6&product=career'),'/workspace/?session=8b663246-4f14-4b40-a96f-d5408df922b6');
 assert.equal(safe('/workspace/?session=bad&product=learn'),'/workspace/?product=learn');
});
