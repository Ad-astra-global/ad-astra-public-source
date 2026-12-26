'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
const qa=require('../scripts/stage-final-visual-qa.cjs');
const publicProject='prj_FX8QO3TIqUNAfFR4enz0bALmjeg1';
const digest=qa.verifyVisualCandidate().digest,sha='a'.repeat(40);
const env={VERCEL:'1',VERCEL_ENV:'preview',VERCEL_TARGET_ENV:'isolated-qa',VERCEL_URL:'ad-astra-public-qa-fixture.vercel.app',VERCEL_ORG_ID:qa.owner,VERCEL_PROJECT_ID:qa.project,VERCEL_GIT_COMMIT_SHA:sha,[qa.FLAG]:'true',[qa.SHA]:sha,[qa.DIGEST]:digest,AD_ASTRA_SUBSCRIPTION_ENVIRONMENT:'development'};
const run=overrides=>cp.spawnSync(process.execPath,[path.resolve(__dirname,'../scripts/check-release.cjs')],{env:{...process.env,...env,...overrides},encoding:'utf8'});
test('only exact dedicated project qualifies visual staging; normal public build still works',()=>{
 assert.equal(qa.project,'prj_sMN1EDQPBMML5SsZdFQRdiBzHU3A');
 assert.equal(run({}).status,0);
 assert.equal(run({VERCEL_PROJECT_ID:publicProject,[qa.FLAG]:'false'}).status,0);
 assert.throws(()=>qa.authorization({...env,VERCEL_PROJECT_ID:publicProject},qa.verifyVisualCandidate()),/VISUAL_QA_PROJECT_DENIED/);
});
test('dedicated visual QA refuses absent flag, production, wrong environment, organization, SHA, digest, or live flags',()=>{
 for(const patch of [{[qa.FLAG]:'false'},{VERCEL_ENV:'production'},{VERCEL_TARGET_ENV:'preview'},{VERCEL_ORG_ID:'wrong'},{VERCEL_PROJECT_ID:'other'},{[qa.SHA]:'b'.repeat(40)},{[qa.DIGEST]:'wrong'},{AD_ASTRA_CUSTOMER_RUNTIME_ENABLED:'true'},{AD_ASTRA_SUBSCRIPTION_ENVIRONMENT:'production'}]){
  const r=run(patch);assert.notEqual(r.status,0,JSON.stringify(patch));
 }
});
test('dedicated visual QA cannot be used for customer workspace status authority',()=>{
 const boundary=require('../lib/qa-workspace-boundary.js');
 assert.throws(()=>boundary.configuration({...env,AD_ASTRA_QA_WORKSPACE_STATUS_ONLY:'true',AD_ASTRA_ACCESS_MODE:'authenticated',AD_ASTRA_STAGING_AUTH_ISSUER:'https://fixture.clerk.accounts.dev',AD_ASTRA_STAGING_WORKSPACE_PROJECT_REF:'fndhppjfqbqtugyivlmt',AD_ASTRA_STAGING_WORKSPACE_BRIDGE_SECRET:'x'.repeat(40)}),/qa_configuration/);
});