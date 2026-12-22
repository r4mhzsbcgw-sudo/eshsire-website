#!/usr/bin/env bash
set -euo pipefail
umask 077
cd /opt/eshsire-public-qa-preflight
state=/var/lib/eshsire-ru-qa
exec 8>"$state/sync.lock"
flock -n 8
resolve() {
  docker run --rm --network host -v "$PWD:/qa:ro" node:24-bookworm-slim node /qa/ru-source-guard.mjs /qa/approved-source.json --resolve
}
next=$(resolve)
field() { docker run --rm -i --network none node:24-bookworm-slim node -e 'let s="";process.stdin.on("data",d=>s+=d);process.stdin.on("end",()=>console.log(JSON.parse(s)[process.argv[1]]))' "$1"; }
sha=$(printf '%s' "$next" | field sourceCommit)
old=$(field sourceCommit < approved-source.json)
[[ "$sha" =~ ^[0-9a-f]{40}$ ]]
if [ "$sha" = "$old" ]; then
  # Rebuild of the same approved source: update deployment identity, not content.
  cp approved-source.json approved-source.previous.json
  printf '%s\n' "$next" > approved-source.json.next
  mv approved-source.json.next approved-source.json
  if ! docker run --rm --network host -v "$PWD:/qa:ro" node:24-bookworm-slim node /qa/ru-source-guard.mjs /qa/approved-source.json; then
    mv approved-source.previous.json approved-source.json; exit 1
  fi
  exit 0
fi
test "$(df -P / | awk 'NR==2 {sub(/%/, "", $5); print $5}')" -lt 70
repo="$state/source-repo.git"
if [ ! -d "$repo" ]; then GIT_TERMINAL_PROMPT=0 git clone --bare https://github.com/r4mhzsbcgw-sudo/eshsire-website.git "$repo"; fi
GIT_TERMINAL_PROMPT=0 git -C "$repo" fetch https://github.com/r4mhzsbcgw-sudo/eshsire-website.git main
git -C "$repo" merge-base --is-ancestor "$sha" FETCH_HEAD
build=$(mktemp -d "$state/build.XXXXXXXX")
trap 'case "$build" in "$state"/build.*) rm -rf -- "$build";; esac' EXIT
git -C "$repo" archive "$sha" | tar -x -C "$build"
# Integrated source carries the reviewed mirror gates directly. Older deployed
# source uses the existing pinned overlay; never apply it a second time.
if [ -f "$build/deploy/ru-origin/Dockerfile" ] && grep -Fq 'ESHSIRE_RU_MIRROR' "$build/src/app/api/inquiries/route.ts" && grep -Fq 'data-ru-intake-closed' "$build/src/components/forms/QuoteRequestForm.tsx"; then
  test -f "$build/.dockerignore"
else
  install -D -m 0644 mirror.Dockerfile "$build/deploy/ru-origin/Dockerfile"
  install -m 0644 mirror.dockerignore "$build/.dockerignore"
  docker run --rm --network none -v "$build:/src" -v "$PWD/mirror-overlay.mjs:/overlay.mjs:ro" node:24-bookworm-slim node /overlay.mjs /src
fi
docker build --network host --cpu-shares 128 --memory 2100m --build-arg NEXT_PUBLIC_YANDEX_METRICA_ID="${NEXT_PUBLIC_YANDEX_METRICA_ID:-115121014}" --label "eshsire.source=$sha" -f "$build/deploy/ru-origin/Dockerfile" -t "eshsire-ru-mirror:$sha" "$build"
test "$(resolve)" = "$next" # Global alias must not have changed during the build.
candidate=$(docker image inspect --format '{{.Id}}' "eshsire-ru-mirror:$sha")
# Verify the immutable candidate on a separate loopback port before touching the
# serving mirror. No database, credentials, or provider flags are injected.
bash verify-locked-candidate.sh "$candidate"
test "$(resolve)" = "$next"
cp approved-source.json approved-source.previous.json
printf '%s\n' "$next" > approved-source.json.next
mv approved-source.json.next approved-source.json
if ! bash promote-ru-mirror.sh "$candidate"; then
  mv approved-source.previous.json approved-source.json
  exit 1
fi
