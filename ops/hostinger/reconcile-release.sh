#!/usr/bin/env bash
set -euo pipefail
cd /opt/comercial-do-norte
compose=(docker compose -f compose.infra.yaml -f compose.storefront.yaml -f compose.app.yaml)
test "$(runuser -u dev -- git -C source rev-parse HEAD)" = 1fdb57bdcaeb31acd3f2b25cfdf82316ea9133bd
sha256sum --quiet -c ops/release-files.sha256
"${compose[@]}" config -q
"${compose[@]}" up -d --no-build --wait --wait-timeout 90
./ops/check-infra.sh
