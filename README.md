# StudyDesk

A local-first academic workspace combining academic management, a personal knowledge base, AI-assisted learning, exam practice, evaluation, and study planning.

## Principles

- Local-first storage and local AI inference by default.
- Source-aware AI: source-grounded answers and AI-expanded material are clearly distinguished.
- Deterministic grading and exam constraints wherever possible.
- Reviewable AI evaluation with evidence and confidence indicators.
- Modular monolith first; avoid premature microservices.
- Untrusted code must never execute inside the API process or unrestricted host.

## Stack

- Frontend: React, TypeScript, Vite
- Backend: FastAPI, Pydantic
- Database: SQLite (SQLAlchemy and Alembic in the next milestone)
- Local AI: Ollama through a provider abstraction
- Tests: Pytest, Vitest, Testing Library

## Repository layout

```text
studydesk/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── schemas/
│   │   └── main.py
│   └── tests/
├── frontend/
│   └── src/
├── docs/
└── .github/workflows/
```

## Requirements

- Python 3.11+
- Node.js 20+
- npm

## Run the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Open http://127.0.0.1:8000/docs.

### Local Ollama connection

StudyDesk connects to Ollama at `http://127.0.0.1:11434` by default. Start Ollama on this Mac, then check installed models with `ollama list`. The backend exposes `GET /api/v1/ai/ollama/status` to report connectivity and installed models. You can override the address with `OLLAMA_BASE_URL` and the request timeout with `OLLAMA_TIMEOUT_SECONDS`.

## Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Tests

Backend: `cd backend && pytest` (includes mocked Ollama connectivity tests)

Frontend: `cd frontend && npm test`

## Roadmap

1. Foundation and health checks
2. Academic data model and SQLite persistence
3. Document library and ingestion
4. Local AI tutor and retrieval
5. Question generation and question bank
6. PYQ analysis and exam engine
7. Answer evaluation and mistake tracking
8. Adaptive learning and planner
9. Productivity, coding practice, and viva
10. Security, backups, accessibility, and end-to-end testing

Advanced handwriting recognition, voice viva, and safe code execution are staged capabilities—not assumed production-ready features.
