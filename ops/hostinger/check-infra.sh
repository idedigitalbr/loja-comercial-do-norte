#!/usr/bin/env bash
set -euo pipefail
systemctl --quiet is-active docker caddy fail2ban
for c in comercial-norte-postgres comercial-norte-api comercial-norte-admin comercial-norte-storefront; do
  state="$(docker inspect --format '{{.State.Health.Status}}' "$c")"
  if [ "$state" != "healthy" ]; then
    echo "Container $c is not healthy (status: $state)" >&2
    exit 1
  fi
done
test -z "$(docker port comercial-norte-postgres)"
cert=/var/lib/docker/volumes/comercial-norte-infra_portainer/_data/certs/cert.pem
curl -fsS --max-time 6 --cacert "$cert" --resolve localhost:9443:127.0.0.1 https://localhost:9443/api/status >/dev/null
echo 'Docker, Caddy, Fail2Ban, PostgreSQL, Portainer and all 4 app containers are healthy.'
domain=https://comercialdonorte.com.br
ua='Mozilla/5.0 (compatible; ComercialNorteHealthCheck/1.0)'
curl -fsS -A "$ua" --max-time 10 "$domain/" -o /dev/null
curl -fsS -A "$ua" --max-time 10 "$domain/admin/" -o /dev/null
curl -fsS -A "$ua" --max-time 10 "$domain/api/v1/health" | jq -e '.status == "ok" and .database == "up"' >/dev/null
curl -fsS -A "$ua" --max-time 10 "$domain/api/v1/catalog/products?limit=1" | jq -e '(if type == "array" then length else (.items | length) end) > 0' >/dev/null
echo 'Public storefront, Admin, API health and catalog checks passed over HTTPS.'
