#!/usr/bin/env bash
set -euo pipefail
umask 077
# Template only; install on approved RU host and provision local restricted pg service.
[[ ${RU_LEAD_BACKUP_APPROVED:-0} == 1 && ${RU_LEAD_RESIDENCY_APPROVED:-0} == 1 && ${RU_LEAD_LEGAL_APPROVED:-0} == 1 ]]
[[ ${RU_LEAD_MODE:-} != synthetic ]]
[[ ${RU_LEAD_BACKUP_AGE_RECIPIENT:-} == age1* ]]
dest=/var/lib/eshsire-ru/backups
[[ -d "$dest" && ! -L "$dest" ]]
export PGSERVICE=eshsire_ru_backup
export PGSERVICEFILE=/etc/eshsire-ru/pg_service.conf
export PGPASSFILE=/etc/eshsire-ru/pgpass
[[ -r "$PGSERVICEFILE" && -r "$PGPASSFILE" ]]
tmp=$(mktemp "$dest/.pending.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
pg_dump --format=custom --no-owner --no-privileges --dbname=service=eshsire_ru_backup | age -r "$RU_LEAD_BACKUP_AGE_RECIPIENT" > "$tmp"
test -s "$tmp"
name="ru-$(date -u +%Y%m%dT%H%M%SZ).dump.age"
[[ ! -e "$dest/$name" ]]
mv -- "$tmp" "$dest/$name"
(cd "$dest";sha256sum "$name" > "$name.sha256";sha256sum -c "$name.sha256")
# No inferred legal retention period, remote upload or automatic customer-data restore.
