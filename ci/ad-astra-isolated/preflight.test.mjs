import test from 'node:test';
import assert from 'node:assert/strict';
import { TARGET as T, verifyTarget } from './preflight.mjs';

const good = () => [
  {id:T.project, accountId:T.team, name:T.projectName, nodeVersion:'22.x',
    ssoProtection:{enabled:true,deploymentType:'all'}},
  {environments:[{id:T.environment, slug:T.slug, type:'preview', domains:[]}]},
  {envs:[]},
];
function mock(fixtures = good(), faults = {}, urls = []) {
  return async (url, opts) => {
    const i = urls.push(url) - 1;
    assert.equal(url.origin, 'https://api.vercel.com');
    assert.equal(url.searchParams.get('teamId'), T.team);
    assert.equal(opts.method, 'GET');
    assert.equal(opts.redirect, 'error');
    assert.equal(opts.headers.Authorization, 'Bearer MOCK-NOT-A-CREDENTIAL');
    return {ok:!faults[i], status:faults[i] ?? 200, json:async () => fixtures[i]};
  };
}
const run = (f, e, u) => verifyTarget('MOCK-NOT-A-CREDENTIAL', mock(f,e,u));
test('exact protected custom environment accepted; OIDC and hosting remain unproven', async () => {
  const urls = [];
  const result = await run(good(), {}, urls);
  assert.equal(result.result, 'management-plane-pass');
  assert.equal(result.downstreamOidcTrust, 'not-attested');
  assert.equal(result.hostedDeployment, 'not-run');
  assert.equal(urls[2].searchParams.get('customEnvironmentId'), T.environment);
  assert.equal(urls[2].searchParams.get('decrypt'), 'false');
  assert.equal(urls.length, 3);
});
for (const [name, edit, error] of [
  ['CRC ownership', x=>x[0].accountId='team_j6Kvrl9GUNuookVpgitad5ER', /ownership/],
  ['wrong project', x=>x[0].id='prj_wrong', /ownership/],
  ['auth disabled', x=>x[0].ssoProtection.enabled=false, /authentication/],
  ['preview-only auth', x=>x[0].ssoProtection.deploymentType='preview', /authentication/],
  ['legacy build root', x=>x[0].rootDirectory='apps/public-market', /project root/],
  ['wrong environment', x=>x[1].environments[0].id='env_wrong', /identity/],
  ['wrong environment type', x=>x[1].environments[0].type='production', /identity/],
  ['missing custom environment', x=>x[1].environments=[], /ambiguous/],
  ['network alias attached', x=>x[1].environments[0].domains=['example.invalid'], /domains/],
  ['unknown alias state', x=>delete x[1].environments[0].domains, /domains/],
  ['automatic branch mapping', x=>x[1].environments[0].branchMatcher={type:'equals',pattern:'main'}, /automatic/i],
  ['configured credential', x=>x[2].envs=[{key:'SYNTHETIC_KEY'}], /not demonstrably empty/],
  ['pagination incomplete', x=>x[2].pagination={next:1}, /not demonstrably empty/],
  ['missing credential metadata', x=>delete x[2].envs, /not demonstrably empty/],
]) test('rejects '+name, async()=>{const f=good();edit(f);await assert.rejects(run(f),error);});
test('rejects authorization failure without reading the error payload', async()=>assert.rejects(run(good(),{0:403}),/HTTP 403/));
test('requires a credential before fetching', async()=>assert.rejects(verifyTarget('', async()=>assert.fail('unexpected request')),/Missing/));
