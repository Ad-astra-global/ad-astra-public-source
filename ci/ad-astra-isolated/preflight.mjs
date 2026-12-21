import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export const TARGET = Object.freeze({
  team: 'team_IfWG0oxCyAGP7Cg86T6aWFqX',
  project: 'prj_FX8QO3TIqUNAfFR4enz0bALmjeg1',
  projectName: 'ad-astra-public-om69',
  environment: 'env_0x8C2QZ9rXRQprnTl97kRn71qEg1',
  slug: 'isolated-qa',
  commit: 'eeb1c2ac28fa96e6d24a8feb3ee722c24a264116',
});

export async function verifyTarget(token, request = fetch) {
  assert(typeof token === 'string' && token.trim() === token && token.length > 0,
    'Missing or malformed Vercel CI credential');
  async function get(path, params = {}) {
    const url = new URL(path, 'https://api.vercel.com');
    url.search = new URLSearchParams({ teamId: TARGET.team, ...params });
    const response = await request(url, {
      method: 'GET', headers: { Authorization: 'Bearer ' + token },
      redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    assert(response.ok, 'Vercel read failed: HTTP ' + response.status);
    return response.json();
  }

  const project = await get('/v9/projects/' + TARGET.project);
  assert(project.id === TARGET.project && project.accountId === TARGET.team &&
    project.name === TARGET.projectName, 'Ad Astra project ownership did not match');
  assert(project.ssoProtection?.enabled === true &&
    project.ssoProtection?.deploymentType === 'all', 'All-deployments authentication required');
  assert([null, undefined, '', '.'].includes(project.rootDirectory),
    'Unexpected project root; do not use an automatic override');

  const listed = await get('/v9/projects/' + TARGET.project + '/custom-environments');
  assert(Array.isArray(listed.environments), 'Missing custom environment list');
  const matches = listed.environments.filter(x => x.slug === TARGET.slug || x.id === TARGET.environment);
  assert(matches.length === 1, 'Missing or ambiguous isolated environment');
  const env = matches[0];
  assert(env.slug === TARGET.slug && env.id === TARGET.environment && env.type === 'preview',
    'Unexpected isolated environment identity or type');
  assert(Array.isArray(env.domains) && env.domains.length === 0, 'Environment has domains or domain state is missing');
  assert(env.branchMatcher == null && env.branchTracking == null,
    'Automatic Git deployment may be enabled');

  const vars = await get('/v10/projects/' + TARGET.project + '/env',
    { customEnvironmentId: TARGET.environment, decrypt: 'false' });
  assert(Array.isArray(vars.envs) && vars.envs.length === 0 && !vars.pagination?.next,
    'Scoped variable list is not demonstrably empty');

  return { result: 'management-plane-pass', target: TARGET,
    projectNodeDefault: project.nodeVersion ?? null, requiredBuildNode: '24.x',
    downstreamOidcTrust: 'not-attested', hostedDeployment: 'not-run' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const token = process.env.VERCEL_TOKEN;
    delete process.env.VERCEL_TOKEN;
    console.log(JSON.stringify(await verifyTarget(token)));
  } catch (e) {
    // Do not print fetch errors, response bodies, headers, or credentials.
    console.error(e?.code === 'ERR_ASSERTION' ? e.message : 'Vercel preflight could not verify the target');
    process.exitCode = 1;
  }
}
