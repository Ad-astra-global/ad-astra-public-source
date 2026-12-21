#!/usr/bin/env bash
set -euo pipefail
sha='8c0194d781786906f5dd1d47d47a16944de7e9fe'
repo=${1:?Pass the path to the Public Source checkout}
node_bin="$(command -v node)"
[[ "$node_bin" = /* && "$("$node_bin" --version)" = v24.* ]] || { echo 'Node 24 is required'; exit 1; }
[[ "$(git -C "$repo" rev-parse HEAD)" = "$sha" ]] || { echo 'Wrong candidate SHA'; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
mkdir "$tmp/home" "$tmp/snapshot"
# This exact tree is the release candidate; local modifications do not enter it.
git -C "$repo" archive --format=tar "$sha" | tar -xf - -C "$tmp/snapshot"
cd "$tmp/snapshot"
run_node() {
  env -i PATH=/usr/bin:/bin HOME="$tmp/home"     AD_ASTRA_CUSTOMER_RUNTIME_ENABLED=false     VERCEL_ORG_ID='team_IfWG0oxCyAGP7Cg86T6aWFqX'     VERCEL_PROJECT_ID='prj_FX8QO3TIqUNAfFR4enz0bALmjeg1'     "$node_bin" "$@"
}
run_node --test test/*.test.cjs
run_node scripts/check-release.cjs
run_node scripts/redis-acceptance.cjs
printf 'Source qualification passed for %s; hosted runtime and Redis not certified.\n' "$sha"
