#!/usr/bin/env bash
set -euo pipefail
systemctl --quiet is-active docker caddy fail2ban
test "$(docker inspect --format '{{.State.Health.Status}}' comercial-norte-postgres)" = healthy
test -z "$(docker port comercial-norte-postgres)"
cert=/var/lib/docker/volumes/comercial-norte-infra_portainer/_data/certs/cert.pem
curl -fsS --max-time 6 --cacert "$cert" --resolve localhost:9443:127.0.0.1 https://localhost:9443/api/status >/dev/null
echo 'Docker, Caddy, Fail2Ban, PostgreSQL and Portainer are healthy.'
domain=https://lojacomercialdonorte.suporteide.digital
curl -fsS --max-time 8 "$domain/" -o /dev/null
curl -fsS --max-time 8 "$domain/admin/" -o /dev/null
curl -fsS --max-time 8 "$domain/api/v1/health" | jq -e '.status == "ok" and .database == "up"' >/dev/null
echo 'Public storefront, Admin and API health checks passed over HTTPS.'
