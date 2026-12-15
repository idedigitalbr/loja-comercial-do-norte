#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "[1/4] Checking bash syntax..."
for s in backup.sh backup-retention.sh check-infra.sh deploy-release.sh reconcile-release.sh; do
  bash -n "${SCRIPT_DIR}/${s}"
done

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

echo "[2/4] Testing backup.sh in isolated fixture (no VPS/real data)..."
FIX_OPS="${TMP_ROOT}/ops-root"
FIX_BIN="${TMP_ROOT}/bin"
mkdir -p "${FIX_OPS}/backups" "${FIX_OPS}/storage/uploads" "${FIX_OPS}/ops" "${FIX_OPS}/secrets" \
  "${TMP_ROOT}/etc/caddy" "${TMP_ROOT}/etc/systemd/system" "$FIX_BIN"

echo "dummy-upload" > "${FIX_OPS}/storage/uploads/test.txt"
echo "comercialdonorte.com.br { respond 200 }" > "${TMP_ROOT}/etc/caddy/Caddyfile"
echo "RELEASE_SHA=0123456789abcdef0123456789abcdef01234567" > "${FIX_OPS}/ops/current-release.env"
echo "SECRET_PASSWORD=super-secret-do-not-backup" > "${FIX_OPS}/secrets/api.env"
echo "pg-root-secret" > "${FIX_OPS}/secrets/postgres-root"
echo "private-key-material" > "${FIX_OPS}/ops/server.key"
cat > "${TMP_ROOT}/etc/systemd/system/comercial-norte-backup.service" <<'EOF'
[Service]
ExecStart=/opt/comercial-do-norte/ops/backup.sh
Environment=DB_PASSWORD=inline-secret-example
EOF

cat > "${FIX_BIN}/docker" <<'EOF'
#!/usr/bin/env bash
if [ "${1:-}" = "exec" ]; then
  printf 'PGDMP_FIXTURE\n'
elif [ "${1:-}" = "inspect" ]; then
  printf 'healthy\n'
elif [ "${1:-}" = "port" ]; then
  exit 0
elif [ "${1:-}" = "stats" ]; then
  printf 'NAME\tCPU\tMEM\ncomercial-norte-postgres\t1.0%%\t100MiB / 2GiB\t5.0%%\n'
fi
EOF
cat > "${FIX_BIN}/pg_restore" <<'EOF'
#!/usr/bin/env bash
printf '1; 2615 2200 SCHEMA - public postgres\n'
EOF
cat > "${FIX_BIN}/systemctl" <<'EOF'
#!/usr/bin/env bash
exit 0
EOF
cat > "${FIX_BIN}/curl" <<'EOF'
#!/usr/bin/env bash
printf '{"status":"ok","database":"up"}\n'
EOF
chmod +x "${FIX_BIN}/docker" "${FIX_BIN}/pg_restore" "${FIX_BIN}/systemctl" "${FIX_BIN}/curl"

export PATH="${FIX_BIN}:${PATH}"

OPS_ROOT="$FIX_OPS" \
BACKUPS_DIR="${FIX_OPS}/backups" \
STORAGE_DIR="${FIX_OPS}/storage" \
CADDYFILE_PATH="${TMP_ROOT}/etc/caddy/Caddyfile" \
SYSTEMD_DIR="${TMP_ROOT}/etc/systemd/system" \
MIN_FREE_KB=1 \
BACKUP_TYPE=daily \
  bash "${SCRIPT_DIR}/backup.sh"

snap_dir="$(find "${FIX_OPS}/backups" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
test -n "$snap_dir"
test -f "${snap_dir}/SHA256SUMS"
test -f "${snap_dir}/BACKUP_META"
grep -q "BACKUP_TYPE=daily" "${snap_dir}/BACKUP_META"
(cd "$snap_dir" && sha256sum -c SHA256SUMS >/dev/null)

# Ensure secrets are excluded and inline unit secrets are redacted
configs_list="$(tar -tzf "${snap_dir}/configs.tar.gz")"
echo "$configs_list" | grep -q "caddy/Caddyfile"
echo "$configs_list" | grep -q "systemd/comercial-norte-backup.service"
if echo "$configs_list" | grep -qE "api\.env|postgres-root|server\.key"; then
  echo "ERROR: Secret file leaked into configs.tar.gz" >&2
  exit 1
fi
unit_extracted="$(tar -xOzf "${snap_dir}/configs.tar.gz" ./systemd/comercial-norte-backup.service)"
echo "$unit_extracted" | grep -q '\[REDACTED_SECRET\]'
if echo "$unit_extracted" | grep -q "inline-secret-example"; then
  echo "ERROR: Inline secret in systemd unit was not redacted" >&2
  exit 1
fi

echo "[3/4] Testing backup-retention.sh (--dry-run only, SHA256SUMS + legacy fallback)..."
RET_DIR="${TMP_ROOT}/retention"
mkdir -p "$RET_DIR"

make_snap() {
  local stamp="$1"
  local btype="$2"
  local corrupt="${3:-0}"
  local d="${RET_DIR}/${stamp}"
  mkdir -p "$d"
  echo "dump-${stamp}" > "${d}/database.dump"
  if [ -n "$btype" ]; then
    printf 'BACKUP_TYPE=%s\n' "$btype" > "${d}/BACKUP_META"
    (cd "$d" && sha256sum database.dump BACKUP_META > SHA256SUMS)
  else
    (cd "$d" && sha256sum database.dump > SHA256SUMS)
  fi
  if [ "$corrupt" -eq 1 ]; then
    echo "tampered" > "${d}/database.dump"
  fi
}

# 10 daily backups (9 with meta, 1 legacy at 03:30Z), 3 pre-deploy (1 legacy at 14:00Z), 1 corrupted
for day in 15 14 13 12 11 10 09 08 07; do
  make_snap "202612${day}T033000Z" "daily" 0
done
make_snap "20261206T033000Z" "" 0         # legacy daily
make_snap "20261215T100000Z" "pre-deploy" 0
make_snap "20261214T150000Z" "pre-deploy" 0
make_snap "20261213T140000Z" "" 0         # legacy pre-deploy
make_snap "20261205T033000Z" "daily" 1    # corrupted SHA256SUMS -> protected

before_count="$(find "$RET_DIR" -mindepth 1 -maxdepth 1 -type d | wc -l)"
report="$(BACKUPS_DIR="$RET_DIR" bash "${SCRIPT_DIR}/backup-retention.sh" --dry-run)"
after_count="$(find "$RET_DIR" -mindepth 1 -maxdepth 1 -type d | wc -l)"
test "$before_count" -eq "$after_count"

echo "$report" | grep -q "20261205T033000Z|FAILED_SHA256SUMS"
echo "$report" | grep -q "20261206T033000Z | type=daily | source=legacy-fallback"
echo "$report" | grep -q "20261213T140000Z | type=pre-deploy | source=legacy-fallback"

if BACKUPS_DIR="$RET_DIR" bash "${SCRIPT_DIR}/backup-retention.sh" --apply 2>/dev/null; then
  echo "ERROR: --apply should have been rejected" >&2
  exit 1
fi

echo "[4/4] Testing check-infra.sh read-only metrics with fixture log..."
FIX_LOG="${TMP_ROOT}/access.log"
cat > "$FIX_LOG" <<'EOF'
{"status":200}
{"status":502}
{"status":500}
EOF
touch "${TMP_ROOT}/portainer.pem"
infra_out="$(
  OPS_ROOT="$FIX_OPS" \
  BACKUPS_DIR="${FIX_OPS}/backups" \
  CADDY_ACCESS_LOG="$FIX_LOG" \
  PORTAINER_CERT="${TMP_ROOT}/portainer.pem" \
  SKIP_PUBLIC_HTTPS=1 \
  SKIP_TLS_CHECK=1 \
    bash "${SCRIPT_DIR}/check-infra.sh"
)"
echo "$infra_out" | grep -q "CADDY_RECENT_5XX_COUNT=2"
echo "$infra_out" | grep -q "DOCKER_STATS:"

echo "All ops/hostinger fixture tests passed."
