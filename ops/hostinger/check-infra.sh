#!/usr/bin/env bash
set -euo pipefail

OPS_ROOT="${OPS_ROOT:-/opt/comercial-do-norte}"
BACKUPS_DIR="${BACKUPS_DIR:-${OPS_ROOT}/backups}"
CADDY_ACCESS_LOG="${CADDY_ACCESS_LOG:-/var/log/comercial-do-norte/access.log}"
PORTAINER_CERT="${PORTAINER_CERT:-/var/lib/docker/volumes/comercial-norte-infra_portainer/_data/certs/cert.pem}"
PUBLIC_DOMAIN="${PUBLIC_DOMAIN:-https://comercialdonorte.com.br}"
TLS_HOST="${TLS_HOST:-comercialdonorte.com.br}"

systemctl --quiet is-active docker caddy fail2ban
for c in comercial-norte-postgres comercial-norte-api comercial-norte-admin comercial-norte-storefront; do
  state="$(docker inspect --format '{{.State.Health.Status}}' "$c")"
  if [ "$state" != "healthy" ]; then
    echo "Container $c is not healthy (status: $state)" >&2
    exit 1
  fi
done
test -z "$(docker port comercial-norte-postgres)"
curl -fsS --max-time 6 --cacert "$PORTAINER_CERT" --resolve localhost:9443:127.0.0.1 https://localhost:9443/api/status >/dev/null
echo 'Docker, Caddy, Fail2Ban, PostgreSQL, Portainer and all 4 app containers are healthy.'

if [ "${SKIP_PUBLIC_HTTPS:-0}" != "1" ]; then
  ua='Mozilla/5.0 (compatible; ComercialNorteHealthCheck/1.0)'
  curl -fsS -A "$ua" --max-time 10 "$PUBLIC_DOMAIN/" -o /dev/null
  curl -fsS -A "$ua" --max-time 10 "$PUBLIC_DOMAIN/admin/" -o /dev/null
  curl -fsS -A "$ua" --max-time 10 "$PUBLIC_DOMAIN/api/v1/health" | jq -e '.status == "ok" and .database == "up"' >/dev/null
  curl -fsS -A "$ua" --max-time 10 "$PUBLIC_DOMAIN/api/v1/catalog/products?limit=1" | jq -e '(if type == "array" then length else (.items | length) end) > 0' >/dev/null
  echo 'Public storefront, Admin, API health and catalog checks passed over HTTPS.'
fi

echo '--- Read-only Infrastructure Metrics ---'

if command -v nproc >/dev/null 2>&1; then
  echo "CPU_CORES=$(nproc)"
fi
if [ -r /proc/loadavg ]; then
  echo "LOAD_AVG=$(awk '{print $1, $2, $3}' /proc/loadavg)"
fi

if command -v free >/dev/null 2>&1; then
  echo 'MEMORY_AND_SWAP:'
  free -h
fi

if command -v df >/dev/null 2>&1 && [ -d "$OPS_ROOT" ]; then
  echo 'DISK_USAGE:'
  df -hP "$OPS_ROOT"
fi

if command -v du >/dev/null 2>&1 && [ -d "$BACKUPS_DIR" ]; then
  echo "BACKUPS_SIZE=$(du -sh "$BACKUPS_DIR" 2>/dev/null | awk '{print $1}')"
fi

if command -v docker >/dev/null 2>&1; then
  echo 'DOCKER_STATS:'
  docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}' \
    comercial-norte-postgres comercial-norte-api comercial-norte-admin comercial-norte-storefront 2>/dev/null || true
fi

if command -v openssl >/dev/null 2>&1 && [ "${SKIP_TLS_CHECK:-0}" != "1" ]; then
  tls_enddate="$(echo | openssl s_client -servername "$TLS_HOST" -connect "${TLS_HOST}:443" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2 || true)"
  if [ -n "$tls_enddate" ]; then
    echo "TLS_CERT_NOT_AFTER=${tls_enddate}"
  else
    echo "TLS_CERT_NOT_AFTER=unavailable"
  fi
fi

if [ -r "$CADDY_ACCESS_LOG" ] && command -v awk >/dev/null 2>&1; then
  count_5xx="$(tail -n 2000 "$CADDY_ACCESS_LOG" | awk '/"status":5[0-9][0-9]| 5[0-9][0-9] / {c++} END {print c+0}')"
  echo "CADDY_RECENT_5XX_COUNT=${count_5xx}"
else
  echo "CADDY_RECENT_5XX_COUNT=unavailable"
fi
