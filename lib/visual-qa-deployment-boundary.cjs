'use strict';
const assert = require('node:assert/strict');
const LEGACY_PUBLIC_PROJECT = 'prj_FX8QO3TIqUNAfFR4enz0bALmjeg1';
const VISUAL_QA_PROJECT = 'prj_sMN1EDQPBMML5SsZdFQRdiBzHU3A';
const QA_ENVIRONMENT = 'isolated-qa';
const AD_ASTRA_TEAM = 'team_IfWG0oxCyAGP7Cg86T6aWFqX';
const ALLOWED_INACTIVE_FLAGS = new Set([
  'AD_ASTRA_ENABLE_LIVE_AI', 'AD_ASTRA_SPEND_BUDGET_VERIFIED',
  'AD_ASTRA_DURABLE_RATE_LIMIT_VERIFIED', 'AD_ASTRA_RUNTIME_AUTH_REVIEWED',
  'AD_ASTRA_SECURITY_REVIEW_APPROVED', 'AD_ASTRA_CUSTOMER_RUNTIME_ENABLED'
]);
const METADATA = ['VERCEL','VERCEL_ENV','VERCEL_TARGET_ENV','VERCEL_DEPLOYMENT_ID',
  'VERCEL_PROJECT_ID','VERCEL_ORG_ID','VERCEL_URL'];
// Build-time guard, not an attestation. The hosted project, owning team,
// environment ID, immutable URL, deployment ID and artifact must also be
// matched using the management plane. Never synthesize system metadata.
function classifyDeployment(env = process.env) {
  if (!METADATA.some(key => env[key] !== undefined)) return 'local';
  if (env.VERCEL_PROJECT_ID === VISUAL_QA_PROJECT) {
    assert.equal(env.VERCEL, '1', 'Visual QA requires Vercel system metadata');
    assert.equal(env.VERCEL_ENV, 'preview', 'Visual QA requires Preview');
    assert.equal(env.VERCEL_TARGET_ENV, QA_ENVIRONMENT, 'Visual QA requires isolated-qa');
    // VERCEL_ORG_ID is a CLI linking variable, not a documented hosted
    // system variable. If present it must agree; ownership must be verified
    // independently against this immutable project ID in management.
    if (env.VERCEL_ORG_ID !== undefined)
      assert.equal(env.VERCEL_ORG_ID, AD_ASTRA_TEAM, 'Unexpected Ad Astra owner');
    assert.match(env.VERCEL_DEPLOYMENT_ID || '', /^dpl_[A-Za-z0-9]+$/, 'Missing deployment identity');
    assert.match(env.VERCEL_URL || '', /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/, 'Missing generated deployment host');
    for (const key of Object.keys(env)) {
      if (key.startsWith('AD_ASTRA_')) {
        const inactive = ALLOWED_INACTIVE_FLAGS.has(key) && env[key] === 'false';
        const developmentOnly = key === 'AD_ASTRA_SUBSCRIPTION_ENVIRONMENT' && env[key] === 'development';
        if (!inactive && !developmentOnly) throw Error('Visual QA cannot carry customer or activation configuration');
      }
      if (/^(?:UPSTASH_REDIS_|KV_REST_|STRIPE_|CLERK_|SUPABASE_|OPENAI_|ANTHROPIC_|AI_GATEWAY_|SANITY_)/.test(key))
        throw Error('Visual QA cannot carry provider credentials or bindings');
    }
    return 'protected-visual-qa';
  }
  assert.equal(env.VERCEL_PROJECT_ID, LEGACY_PUBLIC_PROJECT, 'Unexpected or missing Ad Astra Vercel project');
  assert.equal(env.VERCEL_ORG_ID, AD_ASTRA_TEAM, 'Unexpected or missing Ad Astra Vercel organization');
  return 'legacy-public-held';
}
function assertVisualQaShell(mode, manifest, evidence, homepage) {
  if (mode !== 'protected-visual-qa') return;
  assert.equal(manifest.publicLaunchEnabled, false, 'Public launch remains held');
  assert.equal(manifest.engineAvailable, false, 'Engine remains held');
  assert.deepEqual(evidence.approvedRoutes, [], 'No indexable routes admitted in visual QA');
  assert.match(homepage, /name="robots" content="noindex,follow"/, 'Visual QA homepage requires noindex');
}
module.exports={classifyDeployment,assertVisualQaShell};
