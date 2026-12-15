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
  if ! ollama list | grep -q "nomic-embed-text"; then
    echo "==> Pulling the default local embedding model"
    ollama pull nomic-embed-text
  fi
  echo "==> Installed Ollama models:"
  ollama list
else
  echo "Ollama CLI was not found. Install/start Ollama before using local AI features."
fi

echo "Setup complete. Run ./scripts/start-local.sh to launch StudyDesk."
