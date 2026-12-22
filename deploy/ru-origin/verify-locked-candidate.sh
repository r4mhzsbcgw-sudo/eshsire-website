#!/usr/bin/env bash
set -euo pipefail
image=${1:?immutable image ID required}
[[ "$image" =~ ^sha256:[0-9a-f]{64}$ ]]
id=$(docker run --rm -d --publish 127.0.0.1::3000 --env VERCEL_ENV=ru-locked --env ESHSIRE_RU_MIRROR=1 --env RU_ANALYTICS_APPROVED=0 --env RU_LEAD_ENTRY_APPROVED=0 "$image")
[[ "$id" =~ ^[0-9a-f]{64}$ ]]
trap 'docker stop "$id" >/dev/null 2>&1 || true' EXIT
port=$(docker port "$id" 3000/tcp | sed -n 's/^127\.0\.0\.1://p')
[[ "$port" =~ ^[0-9]+$ ]]
base="http://127.0.0.1:$port"
for i in $(seq 1 30); do if curl -fsS --max-time 5 "$base/ru" >/dev/null; then break; fi; sleep 2; done
for path in /ru /ru/lvt-flooring /ru/contact /ru/blog; do
  curl -fsS --max-time 15 -D - -o /dev/null "$base$path" | grep -Eiq '^x-robots-tag:.*noindex'
  body=$(curl -fsS --max-time 15 "$base$path")
  grep -Fq 'https://www.eshsire.com' <<< "$body"
  if grep -Eq 'https://www.googletagmanager.com/gtag/js|https://mc.yandex.ru/metrika/tag.js' <<< "$body"; then exit 1; fi
done
curl -fsS "$base/ru/contact" | grep -F 'data-ru-intake-closed' >/dev/null
test "$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$base/api/inquiries")" = 503
echo 'Locked candidate verified on isolated loopback'
