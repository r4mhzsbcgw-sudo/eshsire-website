#!/usr/bin/env bash
# Exercises the same promotion decision against throwaway loopback containers.
# It never invokes compose or stops the serving container.
set -euo pipefail
cd "$(dirname "$0")"
source ./promotion-flow.sh
previous=${1:?existing immutable locked image}
[[ "$previous" =~ ^sha256:[0-9a-f]{64}$ ]]
docker image inspect "$previous" >/dev/null
serving=$(docker inspect --format '{{.Id}} {{.Image}}' eshsire-ru-locked-site-1)
id=''
cleanup() { if [[ "$id" =~ ^[0-9a-f]{64}$ ]]; then docker stop "$id" >/dev/null; fi; }
trap cleanup EXIT
promote() {
  cleanup
  id=$(docker run --rm -d --publish 127.0.0.1::3000 --env VERCEL_ENV=ru-locked --env ESHSIRE_RU_MIRROR=1 --env RU_ANALYTICS_APPROVED=0 --env RU_LEAD_ENTRY_APPROVED=0 "$1") || return 1
  [[ "$id" =~ ^[0-9a-f]{64}$ ]]
}
healthy() {
  local port
  port=$(docker port "$id" 3000/tcp | sed -n 's/^127\.0\.0\.1://p')
  [[ "$port" =~ ^[0-9]+$ ]] || return 1
  for i in $(seq 1 30); do
    if curl -fsS --max-time 5 "http://127.0.0.1:$port/ru" >/dev/null; then
      test "$(docker inspect --format '{{.Image}}' "$id")" = "$previous" &&
      test "$(curl -sS -o /dev/null -w '%{http_code}' -X POST "http://127.0.0.1:$port/api/inquiries")" = 503
      return $?
    fi
    sleep 2
  done
  return 1
}
verify() { healthy && echo 'Injecting post-promotion verification failure' >&2; return 1; }
rollback() { promote "$previous" && healthy && echo 'Isolated rollback restored previous immutable image; POST remains 503'; }
promote "$previous"
healthy
initial=$id
if promote_verified_or_restore "$previous"; then echo 'Unexpected promotion success' >&2; exit 1; fi
test "$initial" != "$id"
healthy
test "$serving" = "$(docker inspect --format '{{.Id}} {{.Image}}' eshsire-ru-locked-site-1)"
echo 'Serving container unchanged; isolated rollback drill passed'
