'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {classifyDeployment,assertVisualQaShell}=require('../lib/visual-qa-deployment-boundary.cjs');
const BASE=Object.freeze({VERCEL:'1',VERCEL_ENV:'preview',VERCEL_TARGET_ENV:'isolated-qa',
 VERCEL_PROJECT_ID:'prj_sMN1EDQPBMML5SsZdFQRdiBzHU3A',
 VERCEL_DEPLOYMENT_ID:'dpl_SyntheticFixture',VERCEL_URL:'synthetic-qa.vercel.app'});
const TEAM='team_IfWG0oxCyAGP7Cg86T6aWFqX';
test('ordinary local qualification remains local',()=>assert.equal(classifyDeployment({CI:'1'}),'local'));
test('exact isolated preview permits no customer config; owner evidence remains external',()=>{
 assert.equal(classifyDeployment(BASE),'protected-visual-qa');
 assert.equal(classifyDeployment({...BASE,VERCEL_ORG_ID:TEAM,AD_ASTRA_CUSTOMER_RUNTIME_ENABLED:'false',AD_ASTRA_SUBSCRIPTION_ENVIRONMENT:'development'}),'protected-visual-qa');
});
for(const [key,value] of [
 ['VERCEL',undefined],['VERCEL','0'],['VERCEL_ENV','production'],['VERCEL_ENV','development'],
 ['VERCEL_TARGET_ENV','preview'],['VERCEL_TARGET_ENV','production'],['VERCEL_TARGET_ENV',undefined],
 ['VERCEL_PROJECT_ID','prj_foreign'],['VERCEL_PROJECT_ID',undefined],['VERCEL_ORG_ID','team_foreign'],
 ['VERCEL_DEPLOYMENT_ID',undefined],['VERCEL_DEPLOYMENT_ID','arbitrary'],
 ['VERCEL_URL','www.adastra.global'],['VERCEL_URL','https://synthetic-qa.vercel.app'],['VERCEL_URL',undefined],
 ['AD_ASTRA_CUSTOMER_RUNTIME_ENABLED','true'],['AD_ASTRA_ENABLE_LIVE_AI','true'],['AD_ASTRA_RUNTIME_AUTH_REVIEWED','true'],
 ['AD_ASTRA_QA_WORKSPACE_STATUS_ONLY','true'],['AD_ASTRA_STAGING_WORKSPACE_BRIDGE_SECRET','fixture'],
 ['AD_ASTRA_AUTH_ISSUER','fixture'],['AD_ASTRA_SUBSCRIPTION_ENVIRONMENT','production'],
 ['AD_ASTRA_ACCESS_MODE','authenticated'],['STRIPE_API_KEY','fixture'],['OPENAI_API_KEY','fixture'],
 ['SUPABASE_URL','fixture'],['KV_REST_API_TOKEN','fixture'],['SANITY_API_TOKEN','fixture'],
 ['UPSTASH_REDIS_REST_URL','fixture'],['AI_GATEWAY_API_KEY','fixture']]){
 test('refuse '+key+'='+String(value),()=>{
  const env={...BASE}; if(value===undefined)delete env[key];else env[key]=value;
  assert.throws(()=>classifyDeployment(env));
 });
}
test('legacy target retains its original team check; it is not admitted as visual QA',()=>{
 assert.equal(classifyDeployment({VERCEL_PROJECT_ID:'prj_FX8QO3TIqUNAfFR4enz0bALmjeg1',VERCEL_ORG_ID:TEAM}),'legacy-public-held');
 assert.throws(()=>classifyDeployment({VERCEL_PROJECT_ID:'prj_FX8QO3TIqUNAfFR4enz0bALmjeg1'}));
 assert.throws(()=>classifyDeployment({VERCEL_TARGET_ENV:'isolated-qa'}));
});
const manifest={publicLaunchEnabled:false,engineAvailable:false};
const evidence={approvedRoutes:[]};
const home='<meta name="robots" content="noindex,follow">';
test('visual QA shell holds flags and all route indexing',()=>assert.doesNotThrow(()=>assertVisualQaShell('protected-visual-qa',manifest,evidence,home)));
for(const [name,m,e,h] of [
 ['launch enabled',{...manifest,publicLaunchEnabled:true},evidence,home],
 ['engine enabled',{...manifest,engineAvailable:true},evidence,home],
 ['approved routes',manifest,{approvedRoutes:['/markets/']},home],
 ['home indexable',manifest,evidence,'<meta name="robots" content="index,follow">']]){
 test('visual QA refuses '+name,()=>assert.throws(()=>assertVisualQaShell('protected-visual-qa',m,e,h)));
}
