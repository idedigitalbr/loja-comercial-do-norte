#!/usr/bin/env bash
set -euo pipefail
cd /opt/comercial-do-norte
test -f ops/current-release.env || { echo 'Missing ops/current-release.env' >&2; exit 1; }
# shellcheck disable=SC1091
source ops/current-release.env
compose=(docker compose --env-file ops/current-release.env -f compose.infra.yaml -f compose.storefront.yaml -f compose.app.yaml)
test "$(runuser -u dev -- git -C source rev-parse HEAD)" = "$RELEASE_SHA"
"${compose[@]}" config -q
"${compose[@]}" up -d --no-build --wait --wait-timeout 90
./ops/check-infra.sh
