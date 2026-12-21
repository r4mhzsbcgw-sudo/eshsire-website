#!/usr/bin/env bash
set -euo pipefail
umask 077

host=ru-test.eshsire.com
project=ru-synthetic-0cc485a
db="$project-postgres-1"
intake="$project-intake-1"
db_name=eshsire_synthetic

case "${1:-}" in
  monitor)
    tmp=$(mktemp -d)
    trap 'rm -f "$tmp/headers" "$tmp/robots"; rmdir "$tmp"' EXIT
    curl_args=(--silent --show-error --fail --noproxy '*' --max-time 15)
    for host in ru-test.eshsire.com ru.eshsire.com; do
    curl "${curl_args[@]}" --resolve "$host:443:127.0.0.1" -D "$tmp/headers" -o /dev/null "https://$host/ru"
    grep -Eiq '^x-robots-tag:.*noindex' "$tmp/headers"
    curl "${curl_args[@]}" --resolve "$host:443:127.0.0.1" -o "$tmp/robots" "https://$host/robots.txt"
    if [ "$host" = ru-test.eshsire.com ]; then
      grep -Fxq 'Disallow: /' "$tmp/robots"
    else
      grep -Fxq 'Allow: /' "$tmp/robots"
    fi
    if [ "$(curl --silent --show-error --noproxy '*' --max-time 15 --resolve "$host:443:127.0.0.1" -o /dev/null -w '%{http_code}' "https://$host/api/inquiries")" != 503 ]; then
      echo 'QA intake edge is not rejecting access' >&2; exit 1
    fi
    valid_until=$(openssl s_client -connect 127.0.0.1:443 -servername "$host" -verify_hostname "$host" -verify_return_error </dev/null 2>/dev/null | openssl x509 -checkend 1209600 -noout)
    printf '%s healthy: TLS, robots, blocked intake; %s\n' "$host" "$valid_until"
    done
    [ "$(docker inspect --format '{{.State.Health.Status}}' "$db")" = healthy ]
    [ "$(docker inspect --format '{{.State.Health.Status}}' eshsire-ru-stage-site-1)" = healthy ]
    [ "$(docker inspect --format '{{.State.Health.Status}}' eshsire-ru-locked-site-1)" = healthy ]
    [ "$(df -P / | awk 'NR==2 {sub(/%/, "", $5); print $5}')" -lt 85 ]
    printf 'QA origin healthy: TLS, robots, blocked intake, containers and disk; %s\n' "$valid_until"
    ;;
  backup)
    dest=/var/lib/eshsire-ru-qa/backups
    install -d -m 0700 "$dest"
    [ "$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$db")" = "$project" ]
    [ "$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$intake")" = "$project" ]
    docker exec "$intake" printenv RU_LEAD_MODE | grep -Fxq synthetic
    docker exec "$db" printenv POSTGRES_DB | grep -Fxq "$db_name"
    name="synthetic-$(date -u +%Y%m%d).dump"
    tmp=$(mktemp "$dest/.pending.XXXXXX")
    trap 'rm -f "$tmp"' EXIT
    docker exec "$db" pg_dump -U synthetic -d "$db_name" --format=custom --no-owner --no-privileges > "$tmp"
    docker exec -i "$db" pg_restore --list < "$tmp" | grep -E 'TABLE DATA .* leads ' >/dev/null
    mv -f -- "$tmp" "$dest/$name"
    (cd "$dest"; sha256sum "$name" > "$name.sha256"; sha256sum -c "$name.sha256")
    # Technical retention for synthetic QA only. Not a customer record policy.
    find "$dest" -maxdepth 1 -type f \( -name 'synthetic-????????.dump' -o -name 'synthetic-????????.dump.sha256' \) -mtime +7 -delete
    ;;
  parity)
    docker run --rm --network host -v /opt/eshsire-public-qa-preflight/ru-release-parity.mjs:/test.mjs:ro node:24-bookworm-slim node /test.mjs https://ru.eshsire.com https://www.eshsire.com --strict
    ;;
  source)
    bash /opt/eshsire-public-qa-preflight/sync-ru-release.sh
    ;;
  alert)
    instance=${2:-}
    case "$instance" in monitor|backup|parity|source|selftest) ;; *) exit 2;; esac
    result=$(systemctl show "eshsire-ru-qa@$instance.service" --property=Result --value)
    stamp=$(date -u +%FT%TZ)
    dest=/var/lib/eshsire-ru-qa/alerts
    install -d -m 0700 "$dest"
    msg="time=$stamp component=$instance result=${result:-unknown}"
    tmp=$(mktemp "$dest/.alert.XXXXXX")
    printf '%s\n' "$msg" > "$tmp"
    mv -f "$tmp" "$dest/$instance.latest"
    if [ "$instance" = selftest ]; then logger -p daemon.notice -t eshsire-ru-qa-alert "synthetic $msg"; else logger -p daemon.err -t eshsire-ru-qa-alert "$msg"; fi
    ;;
  *) echo 'Usage: qa-operations.sh monitor|backup|parity|source|alert' >&2; exit 2 ;;
esac
