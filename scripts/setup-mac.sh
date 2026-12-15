#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Setting up StudyDesk backend"
cd "$ROOT_DIR/backend"
if [[ ! -d .venv ]]; then
  python3 -m venv .venv
fi
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"

echo "==> Setting up StudyDesk frontend"
cd "$ROOT_DIR/frontend"
npm install

if command -v ollama >/dev/null 2>&1; then
  MODEL_LIST="$(ollama list 2>/dev/null || true)"
  if [[ -n "$MODEL_LIST" ]]; then
    if ! grep -q "nomic-embed-text" <<<"$MODEL_LIST"; then
      echo "==> Pulling the default local embedding model"
      ollama pull nomic-embed-text
    fi
    echo "==> Installed Ollama models:"
    printf '%s\n' "$MODEL_LIST"
  else
    echo "Ollama is installed but its local service is not running."
    echo "Start Ollama, then run: ollama pull nomic-embed-text"
  fi
else
  echo "Ollama CLI was not found. Install/start Ollama before using local AI features."
fi

echo "Setup complete. Run: bash scripts/start-local.sh"
