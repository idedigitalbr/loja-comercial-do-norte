#!/usr/bin/env bash
set -euo pipefail

cd /opt/comercial-do-norte

usage() {
  echo "Usage: $0 --check | <40-hex-commit-sha> [auto|all|none|service1,service2]" >&2
  exit 1
}

if [ "$#" -eq 1 ] && [ "$1" = "--check" ]; then
  test -f ops/current-release.env || { echo 'Missing ops/current-release.env' >&2; exit 1; }
  # shellcheck disable=SC1091
  source ops/current-release.env
  echo "RELEASE_SHA=${RELEASE_SHA:-unknown}"
  echo "STOREFRONT_TAG=${STOREFRONT_TAG:-unknown}"
  echo "API_TAG=${API_TAG:-unknown}"
  echo "ADMIN_TAG=${ADMIN_TAG:-unknown}"
  ./ops/check-infra.sh
  exit 0
fi

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  usage
fi

TARGET_SHA="$1"
FORCE_SERVICES="${2:-auto}"

if ! [[ "$TARGET_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Invalid commit SHA: $TARGET_SHA" >&2
  exit 1
fi

if ! [[ "$FORCE_SERVICES" =~ ^(auto|all|none|(storefront|api|admin)(,(storefront|api|admin))*)$ ]]; then
  echo "Invalid force_services value: $FORCE_SERVICES" >&2
  exit 1
fi

exec 8>/opt/comercial-do-norte/ops/deploy.lock
if ! flock -n 8; then
  echo 'Another deploy is already in progress' >&2
  exit 1
fi

test -f ops/current-release.env || { echo 'Missing ops/current-release.env' >&2; exit 1; }
# shellcheck disable=SC1091
source ops/current-release.env

PREV_SHA="${RELEASE_SHA}"
PREV_STOREFRONT_TAG="${STOREFRONT_TAG}"
PREV_API_TAG="${API_TAG}"
PREV_ADMIN_TAG="${ADMIN_TAG}"
SHORT_SHA="${TARGET_SHA:0:7}"

cp -f ops/current-release.env ops/previous-release.env

runuser -u dev -- git -C source fetch --prune origin
runuser -u dev -- git -C source cat-file -e "${TARGET_SHA}^{commit}"

CHANGED_FILES=""
if [ "$PREV_SHA" != "$TARGET_SHA" ] && runuser -u dev -- git -C source cat-file -e "${PREV_SHA}^{commit}" 2>/dev/null; then
  CHANGED_FILES="$(runuser -u dev -- git -C source diff --name-only "$PREV_SHA" "$TARGET_SHA")"
fi

NEED_STOREFRONT=0
NEED_API=0
NEED_ADMIN=0
RUN_MIGRATIONS=0

if [ "$FORCE_SERVICES" = "all" ]; then
  NEED_STOREFRONT=1
  NEED_API=1
  NEED_ADMIN=1
elif [ "$FORCE_SERVICES" = "none" ]; then
  NEED_STOREFRONT=0
  NEED_API=0
  NEED_ADMIN=0
elif [ "$FORCE_SERVICES" = "auto" ]; then
  if [ -n "$CHANGED_FILES" ]; then
    while IFS= read -r f; do
      [ -z "$f" ] && continue
      if [[ "$f" =~ ^(apps/storefront/|packages/ui/|packages/contracts/|packages/api-client/|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|turbo\.json$|\.dockerignore$) ]]; then
        NEED_STOREFRONT=1
      fi
      if [[ "$f" =~ ^(apps/api/|packages/contracts/|prisma/|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|turbo\.json$|\.dockerignore$) ]]; then
        NEED_API=1
      fi
      if [[ "$f" =~ ^(apps/admin/|packages/ui/|packages/contracts/|packages/api-client/|apps/storefront/public/assets/|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|turbo\.json$|\.dockerignore$) ]]; then
        NEED_ADMIN=1
      fi
      if [[ "$f" =~ ^prisma/migrations/ ]]; then
        RUN_MIGRATIONS=1
      fi
    done <<< "$CHANGED_FILES"
  fi
else
  IFS=',' read -ra req_services <<< "$FORCE_SERVICES"
  for s in "${req_services[@]}"; do
    case "$s" in
      storefront) NEED_STOREFRONT=1 ;;
      api) NEED_API=1 ;;
      admin) NEED_ADMIN=1 ;;
    esac
  done
  if [ -n "$CHANGED_FILES" ] && grep -q '^prisma/migrations/' <<< "$CHANGED_FILES"; then
    RUN_MIGRATIONS=1
  fi
fi

SERVICES_TO_BUILD=()
UNTOUCHED_SERVICES=()

if [ "$NEED_STOREFRONT" -eq 1 ]; then SERVICES_TO_BUILD+=("storefront"); else UNTOUCHED_SERVICES+=("storefront"); fi
if [ "$NEED_API" -eq 1 ]; then SERVICES_TO_BUILD+=("api"); else UNTOUCHED_SERVICES+=("api"); fi
if [ "$NEED_ADMIN" -eq 1 ]; then SERVICES_TO_BUILD+=("admin"); else UNTOUCHED_SERVICES+=("admin"); fi
UNTOUCHED_SERVICES+=("postgres")

checkout_source() {
  local sha="$1"
  runuser -u dev -- git -C source reset --hard HEAD >/dev/null
  runuser -u dev -- git -C source clean -fd >/dev/null
  runuser -u dev -- git -C source checkout -B main "$sha" >/dev/null
}

if [ "${#SERVICES_TO_BUILD[@]}" -eq 0 ] && [ "$RUN_MIGRATIONS" -eq 0 ]; then
  checkout_source "$TARGET_SHA"
  cat > ops/current-release.env <<EOF
RELEASE_SHA=${TARGET_SHA}
STOREFRONT_TAG=${PREV_STOREFRONT_TAG}
API_TAG=${PREV_API_TAG}
ADMIN_TAG=${PREV_ADMIN_TAG}
EOF
  ./ops/check-infra.sh
  echo "Deploy skipped rebuild/restart: no runtime service files changed between ${PREV_SHA:0:7} and ${SHORT_SHA}."
  echo "Updated RELEASE_SHA=${TARGET_SHA} with all 4 containers untouched and healthy."
  exit 0
fi

echo "Running mandatory pre-deploy backup before deploying ${SHORT_SHA}..."
BACKUP_TYPE=pre-deploy ./ops/backup.sh

checkout_source "$TARGET_SHA"

NEW_STOREFRONT_TAG="${PREV_STOREFRONT_TAG}"
NEW_API_TAG="${PREV_API_TAG}"
NEW_ADMIN_TAG="${PREV_ADMIN_TAG}"
[ "$NEED_STOREFRONT" -eq 1 ] && NEW_STOREFRONT_TAG="${SHORT_SHA}"
[ "$NEED_API" -eq 1 ] && NEW_API_TAG="${SHORT_SHA}"
[ "$NEED_ADMIN" -eq 1 ] && NEW_ADMIN_TAG="${SHORT_SHA}"

cat > ops/candidate-release.env <<EOF
RELEASE_SHA=${TARGET_SHA}
STOREFRONT_TAG=${NEW_STOREFRONT_TAG}
API_TAG=${NEW_API_TAG}
ADMIN_TAG=${NEW_ADMIN_TAG}
EOF

compose_candidate=(docker compose --env-file ops/candidate-release.env -f compose.infra.yaml -f compose.storefront.yaml -f compose.app.yaml)
"${compose_candidate[@]}" config -q

echo "Building changed services: ${SERVICES_TO_BUILD[*]}"
if ! "${compose_candidate[@]}" build "${SERVICES_TO_BUILD[@]}"; then
  echo "Build failed for ${SHORT_SHA}; restoring source to ${PREV_SHA:0:7} without touching running containers." >&2
  checkout_source "$PREV_SHA"
  rm -f ops/candidate-release.env
  exit 1
fi

if [ "$RUN_MIGRATIONS" -eq 1 ]; then
  echo "Applying Prisma migrations safely..."
  if ! "${compose_candidate[@]}" run --rm --no-deps api ./node_modules/.bin/prisma migrate deploy; then
    echo "Prisma migration failed for ${SHORT_SHA}; restoring source to ${PREV_SHA:0:7}. Pre-deploy backup preserved in /opt/comercial-do-norte/backups/." >&2
    checkout_source "$PREV_SHA"
    rm -f ops/candidate-release.env
    exit 1
  fi
fi

mv -f ops/candidate-release.env ops/current-release.env
compose_current=(docker compose --env-file ops/current-release.env -f compose.infra.yaml -f compose.storefront.yaml -f compose.app.yaml)

rollback() {
  echo "Deploy verification failed! Rolling back to ${PREV_SHA:0:7}..." >&2
  cp -f ops/previous-release.env ops/current-release.env
  checkout_source "$PREV_SHA"
  docker compose --env-file ops/current-release.env -f compose.infra.yaml -f compose.storefront.yaml -f compose.app.yaml \
    up -d --no-build --no-deps --wait --wait-timeout 90 "${SERVICES_TO_BUILD[@]}"
  ./ops/check-infra.sh || true
  echo "Rollback completed to ${PREV_SHA:0:7}." >&2
}

if ! "${compose_current[@]}" up -d --no-build --no-deps --wait --wait-timeout 90 "${SERVICES_TO_BUILD[@]}"; then
  rollback
  exit 1
fi

if ! ./ops/check-infra.sh; then
  rollback
  exit 1
fi

echo "=== DEPLOY SUCCESS ==="
echo "Commit SHA: ${TARGET_SHA}"
echo "Updated services: ${SERVICES_TO_BUILD[*]}"
echo "Untouched services: ${UNTOUCHED_SERVICES[*]}"
echo "Release tags: STOREFRONT=${NEW_STOREFRONT_TAG} API=${NEW_API_TAG} ADMIN=${NEW_ADMIN_TAG}"
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
