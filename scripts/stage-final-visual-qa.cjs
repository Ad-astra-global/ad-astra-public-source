'use strict';
// Final visual candidate is outside public/ and is never staged by ordinary builds.
// A protected Vercel isolated-QA build must be separately authorized with the exact
// Git revision + candidate digest. This is a fail-closed build guard, not an SSO check.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'..'),source=path.join(repo,'qa','final-visual-baseline'),site=path.join(source,'site'),name='_visual-qa';
const owner='team_IfWG0oxCyAGP7Cg86T6aWFqX',project='prj_FX8QO3TIqUNAfFR4enz0bALmjeg1';
const FLAG='AD_ASTRA_FINAL_VISUAL_QA_ENABLED',DIGEST='AD_ASTRA_FINAL_VISUAL_QA_DIGEST',SHA='AD_ASTRA_FINAL_VISUAL_QA_APPROVED_SHA';
const liveFlags=['AD_ASTRA_ENABLE_LIVE_AI','AD_ASTRA_CUSTOMER_RUNTIME_ENABLED','AD_ASTRA_SPEND_BUDGET_VERIFIED','AD_ASTRA_DURABLE_RATE_LIMIT_VERIFIED','AD_ASTRA_RUNTIME_AUTH_REVIEWED','AD_ASTRA_SECURITY_REVIEW_APPROVED'];
const sha=(bytes)=>crypto.createHash('sha256').update(bytes).digest('hex');
function json(f){return JSON.parse(fs.readFileSync(f,'utf8'));}
function walk(dir,prefix=''){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(ent=>{assert.ok(!ent.isSymbolicLink(),'VISUAL_QA_SYMLINK_DENIED');const rel=prefix+ent.name;return ent.isDirectory()?walk(path.join(dir,ent.name),rel+'/'):[rel];});}
function verifyVisualCandidate(base=source){
 const root=path.join(base,'site'),manifest=json(path.join(base,'candidate-manifest.json'));
 assert.equal(manifest.schema,'ad-astra/private-graphics-candidate/v1');assert.equal(manifest.productionAccepted,false);assert.equal(manifest.customerActivation,false);assert.equal(manifest.workerHostedBinding,null);assert.equal(manifest.noExternalWrites,true);
 const actual=walk(root).sort(),seen=new Set();
 for(const file of manifest.files){
  assert.match(file.path,/^[A-Za-z0-9_./-]+$/);assert.ok(file.path.split('/').every(x=>x&&x!=='.'&&x!=='..')&&!seen.has(file.path),'VISUAL_QA_PATH_DENIED');seen.add(file.path);
  const item=path.join(root,file.path);assert.ok(fs.realpathSync(item).startsWith(fs.realpathSync(root)+path.sep),'VISUAL_QA_PATH_DENIED');
  const b=fs.readFileSync(item);assert.equal(b.length,file.bytes,'VISUAL_QA_BYTES_MISMATCH '+file.path);assert.equal(sha(b),file.sha256,'VISUAL_QA_DIGEST_MISMATCH '+file.path);
  if(file.path.endsWith('.html')){const text=b.toString('utf8');assert.match(text,/name="robots" content="noindex,nofollow"/);assert.doesNotMatch(text,/<form\b|\bcontenteditable=|https?:\/\//i,'VISUAL_QA_UNEXPECTED_INTERACTION '+file.path);}
 }
 assert.deepEqual(actual,[...seen].sort(),'VISUAL_QA_INVENTORY_MISMATCH');
 const routes=json(path.join(base,'routes.json'));const fileRoutes=actual.filter(x=>x==='index.html'||x.endsWith('/index.html')).map(x=>'/'+x.replace(/index\.html$/,'')).sort();
 const mapped=routes.map(x=>x.path==='/'?'/':'/'+x.path.replace(/^\//,'')).sort();assert.equal(mapped.length,39);assert.deepEqual(mapped,fileRoutes);
 const canonical=json(path.join(repo,'public','route-release-evidence.json')).routes.map(x=>x.path).sort();assert.deepEqual(fileRoutes,canonical,'VISUAL_QA_CANONICAL_ROUTE_MAP_MISMATCH');
 const portfolio=json(path.join(base,'portfolio.json'));assert.equal(portfolio.length,69);assert.equal(new Set(portfolio.map(x=>x.id)).size,69);assert.equal(portfolio.filter(x=>x.kind==='product').length,37);assert.equal(portfolio.filter(x=>x.kind==='solution').length,32);
 return Object.freeze({root,digest:sha(JSON.stringify(manifest.files)),fileCount:actual.length,routeCount:fileRoutes.length});
}
function authorization(env,verified){
 if(env[FLAG]===undefined||env[FLAG]===''||env[FLAG]==='false')return false;
 assert.equal(env[FLAG],'true','VISUAL_QA_INVALID_ENABLE');
 assert.equal(env.VERCEL,'1','VISUAL_QA_HOSTED_REQUIRED');assert.equal(env.VERCEL_ENV,'preview','VISUAL_QA_PREVIEW_ONLY');assert.equal(env.VERCEL_TARGET_ENV,'isolated-qa','VISUAL_QA_ENVIRONMENT_DENIED');
 assert.equal(env.VERCEL_PROJECT_ID,project,'VISUAL_QA_PROJECT_DENIED');assert.equal(env.VERCEL_ORG_ID,owner,'VISUAL_QA_OWNER_DENIED');
 assert.match(env.VERCEL_URL||'',/^[a-z0-9][a-z0-9-]{4,160}\.vercel\.app$/i,'VISUAL_QA_GENERATED_HOST_REQUIRED');
 assert.match(env.VERCEL_GIT_COMMIT_SHA||'',/^[0-9a-f]{40}$/,'VISUAL_QA_GIT_IDENTITY_REQUIRED');assert.equal(env[SHA],env.VERCEL_GIT_COMMIT_SHA,'VISUAL_QA_EXACT_SHA_NOT_ADMITTED');
 assert.equal(env[DIGEST],verified.digest,'VISUAL_QA_DIGEST_NOT_ADMITTED');
 for(const f of liveFlags)assert.ok(env[f]===undefined||env[f]===''||env[f]==='false','VISUAL_QA_LIVE_FLAG_DENIED '+f);
 assert.ok(!env.AD_ASTRA_SUBSCRIPTION_ENVIRONMENT||env.AD_ASTRA_SUBSCRIPTION_ENVIRONMENT==='development','VISUAL_QA_COMMERCIAL_ENV_DENIED');
 return true;
}
function stage({env=process.env,out=path.join(repo,'public'),base=source}={}){
 const dest=path.join(out,name);
 // Refuse stale output even on otherwise disabled builds.
 assert.ok(!fs.existsSync(dest),'VISUAL_QA_STALE_OR_EXISTING_OUTPUT_DENIED');
 if(env[FLAG]===undefined||env[FLAG]===''||env[FLAG]==='false')return {state:'NOT_STAGED',publicRouteChanges:0};
 const verified=verifyVisualCandidate(base);authorization(env,verified);
 const release=json(path.join(repo,'public','release-manifest.json'));
 assert.equal(release.publicLaunchEnabled,false);assert.equal(release.engineAvailable,false);assert.equal(release.revenueCatalog.checkoutEnabled,false);assert.equal(release.revenueCatalog.paymentCollectionEnabled,false);
 const cfg=json(path.join(repo,'vercel.json'));assert.equal(cfg.git.deploymentEnabled,false);
 const tmp=fs.mkdtempSync(path.join(out,'.visual-qa-build-')),staged=path.join(tmp,'candidate');
 try{fs.cpSync(verified.root,staged,{recursive:true,errorOnExist:true,force:false});assert.equal(walk(staged).length,verified.fileCount);const stagedManifest=json(path.join(base,'candidate-manifest.json'));for(const f of stagedManifest.files)assert.equal(sha(fs.readFileSync(path.join(staged,f.path))),f.sha256,'VISUAL_QA_STAGED_DIGEST_MISMATCH '+f.path);fs.renameSync(staged,dest);fs.rmdirSync(tmp);}
 catch(e){fs.rmSync(tmp,{recursive:true,force:true});throw e;}
 return {state:'STAGED_ISOLATED_QA',routePrefix:'/'+name+'/',digest:verified.digest,fileCount:verified.fileCount,routeCount:verified.routeCount,canonicalPublicRoutesModified:0,productionAccepted:false,protectionVerified:false};
}
if(require.main===module)try{console.log(JSON.stringify(stage()));}catch(e){console.error('AD_ASTRA_FINAL_VISUAL_QA_DENIED',e.message);process.exitCode=1;}
module.exports={verifyVisualCandidate,authorization,stage,FLAG,DIGEST,SHA,liveFlags,owner,project};
