'use strict';
const PUBLIC_HOSTS = new Set(['adastra.global', 'www.adastra.global']);
function requestHost(req) {
  return String(req.headers?.host || '').toLowerCase();
}
function isSiteHost(host) {
  return PUBLIC_HOSTS.has(host) || Boolean(host && host === process.env.VERCEL_URL);
}
function expectedAuthorizedParty(host) {
  if (PUBLIC_HOSTS.has(host)) return 'https://' + host;
  // Keep the existing authorization behavior on the exact Vercel preview host.
  return isSiteHost(host) ? 'https://adastra.global' : null;
}
module.exports = { requestHost, isSiteHost, expectedAuthorizedParty };
