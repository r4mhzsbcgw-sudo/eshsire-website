#!/usr/bin/env bash
# Keep the same failure path in production and in the isolated rollback drill.
promote_verified_or_restore() {
  local candidate=$1
  if promote "$candidate" && verify; then return 0; fi
  rollback || echo 'CRITICAL: previous image not verified' >&2
  return 1
}
