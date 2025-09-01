#!/usr/bin/env bash
set -Eeuo pipefail

# Runs Beatsync monorepo services easily.
# Usage:
#   scripts/run-all.sh            # run both (preferred)
#   scripts/run-all.sh all        # run both (same as above)
#   scripts/run-all.sh server     # run server only
#   scripts/run-all.sh client     # run client only

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
MODE="${1:-all}"

command -v bun >/dev/null 2>&1 || {
  echo "[run-all] Bun is required. Install from https://bun.sh" >&2
  exit 1
}

cleanup() {
  echo
  echo "[run-all] Stopping..."
  # Kill all child processes started by this script
  pkill -P $$ || true
}
trap cleanup INT TERM EXIT

run_root_dev() {
  if (cd "$ROOT_DIR" && bun run dev); then
    return 0
  fi
  return 1
}

run_individual() {
  echo "[run-all] Falling back to launching apps individually..."
  (
    cd "$ROOT_DIR/apps/server"
    echo "[run-all] ⬢ server: http://localhost:8080"
    bun run dev
  ) &
  SERVER_PID=$!

  (
    cd "$ROOT_DIR/apps/client"
    echo "[run-all] ⬢ client: http://localhost:3000 (fallback 3001)"
    bun run dev
  ) &
  CLIENT_PID=$!

  echo "[run-all] PIDs -> server:$SERVER_PID client:$CLIENT_PID"
  wait $SERVER_PID $CLIENT_PID
}

case "$MODE" in
  all)
    # Prefer the monorepo dev script if available
    if ! run_root_dev; then
      run_individual
    fi
    ;;
  server)
    (
      cd "$ROOT_DIR/apps/server"
      echo "[run-all] ⬢ server: http://localhost:8080"
      exec bun run dev
    )
    ;;
  client)
    (
      cd "$ROOT_DIR/apps/client"
      echo "[run-all] ⬢ client: http://localhost:3000 (fallback 3001)"
      exec bun run dev
    )
    ;;
  *)
    echo "Usage: scripts/run-all.sh [all|server|client]" >&2
    exit 1
    ;;
esac
