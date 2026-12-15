#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  [[ -z "$BACKEND_PID" ]] || kill "$BACKEND_PID" 2>/dev/null || true
  [[ -z "$FRONTEND_PID" ]] || kill "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

mkdir -p "$ROOT_DIR/backend/data/logs"

(
  cd "$ROOT_DIR/backend"
  source .venv/bin/activate
  exec uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
) >"$ROOT_DIR/backend/data/logs/backend.log" 2>&1 &
BACKEND_PID=$!

(
  cd "$ROOT_DIR/frontend"
  exec npm run dev
) >"$ROOT_DIR/backend/data/logs/frontend.log" 2>&1 &
FRONTEND_PID=$!

echo "StudyDesk API: http://127.0.0.1:8000/docs"
echo "StudyDesk UI:  http://127.0.0.1:5173"
echo "Logs: backend/data/logs/"
echo "Press Ctrl+C to stop both processes."
wait
