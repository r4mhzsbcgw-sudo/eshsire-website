#!/usr/bin/env bash
# An integrated source must never be passed through the legacy overlay.
mirror_source_mode() {
  local build=$1
  local api=0 form=0
  grep -Fq 'ESHSIRE_RU_MIRROR' "$build/src/app/api/inquiries/route.ts" && api=1
  grep -Fq 'data-ru-intake-closed' "$build/src/components/forms/QuoteRequestForm.tsx" && form=1
  if [ "$api" = 1 ] || [ "$form" = 1 ]; then
    # A partially integrated archive is unsafe in either mode.
    [ "$api" = 1 ] && [ "$form" = 1 ] && [ -f "$build/deploy/ru-origin/Dockerfile" ] || return 1
    test -f "$build/.dockerignore" || return 1
    echo integrated
  else
    echo legacy
  fi
}
