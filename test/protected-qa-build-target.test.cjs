'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const path = require('node:path');

const originalProject = 'prj_FX8QO3TIqUNAfFR4enz0bALmjeg1';
const qaProject = 'prj_sMN1EDQPBMML5SsZdFQRdiBzHU3A';
const team = 'team_IfWG0oxCyAGP7Cg86T6aWFqX';
const preview = {
  VERCEL: '1',
  VERCEL_ENV: 'preview',
  VERCEL_TARGET_ENV: 'preview',
  VERCEL_PROJECT_ID: qaProject,
  VERCEL_ORG_ID: team,
};
function check(env) {
  const result = spawnSync(process.execPath, [path.join(__dirname, '../scripts/check-release.cjs')], {
    env, encoding: 'utf8', timeout: 5000,
  });
  assert.ifError(result.error);
  return result;
}
for (const [name, env] of [
  ['original project production', {...preview, VERCEL_PROJECT_ID: originalProject, VERCEL_ENV: 'production', VERCEL_TARGET_ENV: 'production'}],
  ['original project isolated QA', {...preview, VERCEL_PROJECT_ID: originalProject, VERCEL_TARGET_ENV: 'isolated-qa'}],
  ['separate QA project Preview', preview],
]) {
  test('release target admits ' + name, () => {
    const result = check(env);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /AD_ASTRA_STATIC_RELEASE_PASS/);
  });
}
for (const [name, env, message] of [
  ['QA production', {...preview, VERCEL_ENV: 'production', VERCEL_TARGET_ENV: 'production'}, /requires Preview/],
  ['QA custom environment', {...preview, VERCEL_TARGET_ENV: 'other'}, /requires the built-in Preview target/],
  ['QA wrong team', {...preview, VERCEL_ORG_ID: 'team_other'}, /missing Ad Astra Vercel organization/],
  ['QA missing Vercel marker', {...preview, VERCEL: ''}, /requires a Vercel build/],
  ['QA customer runtime on', {...preview, AD_ASTRA_CUSTOMER_RUNTIME_ENABLED: 'true'}, /cannot enable the customer runtime/],
  ['unrelated project', {...preview, VERCEL_PROJECT_ID: 'prj_other'}, /missing Ad Astra Vercel project/],
]) {
  test('release target rejects ' + name, () => {
    const result = check(env);
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
  });
}
