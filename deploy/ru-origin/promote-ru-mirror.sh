#!/usr/bin/env bash
set -euo pipefail
umask 077
cd /opt/eshsire-public-qa-preflight
exec 9>/var/lib/eshsire-ru-qa/promotion.lock
flock -n 9

# Only an existing SHA-pinned image built from the verified production source may be promoted.
# The caller must independently verify the global deployment and record the exact image ID.
candidate=${1:?provide a verified immutable image ID}
[[ "$candidate" =~ ^sha256:[0-9a-f]{64}$ ]]
docker image inspect "$candidate" >/dev/null
previous=$(docker inspect --format '{{.Image}}' eshsire-ru-locked-site-1)
promote() {
  ESHSIRE_RU_RELEASE_IMAGE="$1" docker compose -p eshsire-ru-locked -f compose.ru-locked.yml up -d --no-build
}
rollback() {
  echo 'Moscow promotion failed; restoring previous immutable image' >&2
  promote "$previous"
  for i in $(seq 1 30); do if curl -fsS --max-time 5 http://127.0.0.1:3397/ru >/dev/null; then
    test "$(docker inspect --format '{{.Image}}' eshsire-ru-locked-site-1)" = "$previous"
    test "$(curl -sS -o /dev/null -w '%{http_code}' -X POST http://127.0.0.1:3397/api/inquiries)" = 503
    return 0
  fi; sleep 2; done
  echo 'Rollback health check failed; operator intervention required' >&2; return 1
}
verify() {
  for i in $(seq 1 30); do
    if curl -fsS --max-time 5 http://127.0.0.1:3397/ru >/dev/null; then break; fi
    sleep 2
  done
  docker run --rm --network host -v "$PWD:/qa:ro" node:24-bookworm-slim node /qa/ru-source-guard.mjs /qa/approved-source.json &&
  docker run --rm --network host -v "$PWD:/qa:ro" node:24-bookworm-slim node /qa/ru-public-stage-smoke.mjs https://ru.eshsire.com &&
  docker run --rm --network host -v "$PWD:/qa:ro" node:24-bookworm-slim node /qa/ru-release-parity.mjs https://ru.eshsire.com https://www.eshsire.com --strict
}
echo "Moscow promotion previous=$previous candidate=$candidate"
if ! promote "$candidate" || ! verify; then rollback || echo 'CRITICAL: previous image not verified' >&2; exit 1; fi
echo "Moscow promotion verified candidate=$candidate"
