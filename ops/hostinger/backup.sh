#!/usr/bin/env bash
set -euo pipefail
umask 077
cd /opt/comercial-do-norte
exec 9>backups/backup.lock
flock -n 9
available=$(df -Pk backups | awk 'NR==2 {print $4}')
test "$available" -gt 10485760 || { echo 'Insufficient free space for a backup'; exit 1; }
stamp=$(date -u +%Y%m%dT%H%M%SZ)
stage=$(mktemp -d "backups/.$stamp.XXXXXX")
docker exec comercial-norte-postgres pg_dump -U postgres -d comercial_norte --format=custom --no-owner --no-acl > "$stage/database.dump"
pg_restore --list "$stage/database.dump" > "$stage/database.toc"
test -s "$stage/database.toc"
tar -czf "$stage/uploads.tar.gz" -C storage uploads
tar -tzf "$stage/uploads.tar.gz" > "$stage/uploads.list"
test -s "$stage/uploads.list"
(
    cd "$stage"
    sha256sum database.dump uploads.tar.gz > SHA256SUMS
    sha256sum -c SHA256SUMS
)
mv -T "$stage" "backups/$stamp"
printf 'Verified private database and media backup: %s\n' "$stamp"
