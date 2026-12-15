#!/usr/bin/env bash
set -euo pipefail
umask 077

OPS_ROOT="${OPS_ROOT:-/opt/comercial-do-norte}"
BACKUPS_DIR="${BACKUPS_DIR:-${OPS_ROOT}/backups}"
STORAGE_DIR="${STORAGE_DIR:-${OPS_ROOT}/storage}"
CADDYFILE_PATH="${CADDYFILE_PATH:-/etc/caddy/Caddyfile}"
SYSTEMD_DIR="${SYSTEMD_DIR:-/etc/systemd/system}"
POSTGRES_CONTAINER="${POSTGRES_CONTAINER:-comercial-norte-postgres}"
POSTGRES_USER="${POSTGRES_USER:-postgres}"
POSTGRES_DB="${POSTGRES_DB:-comercial_norte}"
MIN_FREE_KB="${MIN_FREE_KB:-10485760}"
BACKUP_TYPE="${BACKUP_TYPE:-}"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --type)
      shift
      BACKUP_TYPE="${1:-}"
      ;;
    --type=*)
      BACKUP_TYPE="${1#--type=}"
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 1
      ;;
  esac
  shift
done

if [ -z "$BACKUP_TYPE" ]; then
  utc_hhmm="$(date -u +%H%M)"
  if [ "$utc_hhmm" -ge 320 ] && [ "$utc_hhmm" -le 345 ]; then
    BACKUP_TYPE="daily"
  else
    BACKUP_TYPE="manual"
  fi
fi

case "$BACKUP_TYPE" in
  daily|weekly|pre-deploy|manual) ;;
  *)
    echo "Invalid BACKUP_TYPE: $BACKUP_TYPE (expected daily|weekly|pre-deploy|manual)" >&2
    exit 1
    ;;
esac

mkdir -p "$BACKUPS_DIR"
cd "$OPS_ROOT"
exec 9>"${BACKUPS_DIR}/backup.lock"
flock -n 9

available=$(df -Pk "$BACKUPS_DIR" | awk 'NR==2 {print $4}')
test "$available" -gt "$MIN_FREE_KB" || { echo 'Insufficient free space for a backup' >&2; exit 1; }

stamp=$(date -u +%Y%m%dT%H%M%SZ)
stage=$(mktemp -d "${BACKUPS_DIR}/.${stamp}.XXXXXX")
cleanup_stage() {
  if [ -d "${stage:-}" ]; then
    rm -rf "$stage"
  fi
}
trap cleanup_stage EXIT

docker exec "$POSTGRES_CONTAINER" pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner --no-acl > "$stage/database.dump"
pg_restore --list "$stage/database.dump" > "$stage/database.toc"
test -s "$stage/database.toc"

tar -czf "$stage/uploads.tar.gz" -C "$STORAGE_DIR" uploads
tar -tzf "$stage/uploads.tar.gz" > "$stage/uploads.list"
test -s "$stage/uploads.list"

# Non-secret operational configs only: secrets/, *.key, *.pem, api.env, postgres-root and portainer-admin are explicitly excluded.
cfg_stage="$stage/.configs"
mkdir -p "$cfg_stage/ops" "$cfg_stage/caddy" "$cfg_stage/systemd"

copy_non_secret_file() {
  local src="$1"
  local dest="$2"
  local base
  base="$(basename "$src")"
  case "$base" in
    *secret*|*password*|*token*|*.key|*.pem|*.p12|*.pfx|api.env|postgres-root|portainer-admin|.env|.env.*)
      return 0
      ;;
  esac
  if [ -f "$src" ]; then
    cp -p "$src" "$dest"
  fi
}

for f in compose.infra.yaml compose.storefront.yaml compose.app.yaml compose.management.yaml; do
  copy_non_secret_file "${OPS_ROOT}/${f}" "${cfg_stage}/${f}"
done

for f in current-release.env previous-release.env release-files.sha256 Caddyfile.integrated; do
  copy_non_secret_file "${OPS_ROOT}/ops/${f}" "${cfg_stage}/ops/${f}"
done

if [ -f "$CADDYFILE_PATH" ]; then
  copy_non_secret_file "$CADDYFILE_PATH" "${cfg_stage}/caddy/Caddyfile"
fi

if [ -d "$SYSTEMD_DIR" ]; then
  shopt -s nullglob
  for unit in "${SYSTEMD_DIR}"/comercial-norte*.service "${SYSTEMD_DIR}"/comercial-norte*.timer "${SYSTEMD_DIR}"/comercial-do-norte*.service "${SYSTEMD_DIR}"/comercial-do-norte*.timer; do
    [ -f "$unit" ] || continue
    unit_name="$(basename "$unit")"
    # Redact inline secret-looking Environment= lines if any exist in systemd units.
    sed -E 's/^([[:space:]]*Environment=.*(SECRET|PASSWORD|TOKEN|KEY|AUTH|DATABASE_URL)=).*/\1[REDACTED_SECRET]/I' "$unit" > "${cfg_stage}/systemd/${unit_name}"
  done
  shopt -u nullglob
fi

tar -czf "$stage/configs.tar.gz" -C "$cfg_stage" .
tar -tzf "$stage/configs.tar.gz" > "$stage/configs.list"
rm -rf "$cfg_stage"

cat > "$stage/BACKUP_META" <<EOF
BACKUP_TYPE=${BACKUP_TYPE}
CREATED_AT_UTC=${stamp}
HOST_OPS_ROOT=${OPS_ROOT}
SECRETS_EXCLUDED=true
EOF

(
  cd "$stage"
  sha256sum database.dump uploads.tar.gz configs.tar.gz BACKUP_META > SHA256SUMS
  sha256sum -c SHA256SUMS
)

mv -T "$stage" "${BACKUPS_DIR}/${stamp}"
trap - EXIT
printf 'Verified private database, media and config backup (%s): %s\n' "$BACKUP_TYPE" "$stamp"
