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
- Database: SQLite (SQLAlchemy; Alembic migrations are a follow-up)
- Local AI: Ollama through a provider abstraction
- Tests: Pytest, Vitest, Testing Library

## Repository layout

```text
studydesk/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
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
- Ollama for local embeddings and local model inference

## Run the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Open http://127.0.0.1:8000/docs.

### Local Ollama connection and embeddings

StudyDesk connects to Ollama at `http://127.0.0.1:11434` by default. Start Ollama on this Mac, then check installed models with `ollama list`. The backend exposes `GET /api/v1/ai/ollama/status` to report connectivity and installed models.

Document semantic search needs an embedding model. The default is `nomic-embed-text`; install it once with:

```bash
ollama pull nomic-embed-text
```

You can configure the embedding model with `OLLAMA_EMBEDDING_MODEL`, the Ollama address with `OLLAMA_BASE_URL`, and the embedding request timeout with `OLLAMA_EMBEDDING_TIMEOUT_SECONDS`.

After uploading a PDF or PowerPoint deck, index it:

```bash
curl -X POST http://127.0.0.1:8000/api/v1/documents/1/index
```

Search indexed passages by meaning:

```bash
curl --get http://127.0.0.1:8000/api/v1/documents/search \
  --data-urlencode "q=explain the rate of change" \
  --data-urlencode "limit=5"
```

Results include the original filename and page number so retrieved passages can be traced back to their source. Embeddings are stored locally in SQLite. This first implementation compares vectors in-process; a dedicated vector index can be introduced if the library grows substantially.

### Current ingestion limits

- PDF and PowerPoint (`.pptx`) upload are supported. PDF pages and slide text are extracted locally; both can be indexed for semantic search.
- Scanned-page and image-only slide OCR is not implemented yet.
- Password-protected PDFs are not supported.
- Search only returns passages from documents that have been indexed successfully.

## Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Tests

Backend: `cd backend && pytest` (Ollama calls are mocked; tests do not require a running model).

Frontend: `cd frontend && npm test`.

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


## Learning Studio

The workspace includes a monochrome Learning Studio with focused Study tools, Question studio, Examinations, Planner and Progress sections. AI Notes Maker turns selected PDFs or PowerPoint decks into source-cited notes using local Ollama and saves them to the local notes library. Other workflows include source-grounded tutor chat, question generation and evaluation, exact-mark practice-paper assembly, PYQ keyword analysis, formula sheets, viva prompts, spaced repetition and progress analytics.

See [docs/learning-engine.md](docs/learning-engine.md) for endpoints, algorithms, and prototype limitations. All model inference and embeddings use the configured local Ollama server.


## One-time macOS setup

From the repository root:

```bash
bash scripts/setup-mac.sh
```

This creates the backend virtual environment, installs Python and npm dependencies, and pulls the default local embedding model if Ollama is running. It does not assume or download a chat model; choose one from the installed models shown in the Learning Studio.

## Start StudyDesk

```bash
bash scripts/start-local.sh
```

Then open http://127.0.0.1:5173. API docs are at http://127.0.0.1:8000/docs. Press Ctrl+C in the launcher terminal to stop both services.

## DSA Coding Arena

The DSA Practice bank opens an in-app C17 coding workspace. Programs are compiled with GCC 14 and run in short-lived Docker containers with networking disabled, a read-only root filesystem, dropped Linux capabilities, and process/memory/CPU limits plus a hard timeout. The API process never executes submitted source code.

Install and start Docker Desktop, then pull the C compiler image once:

```bash
docker pull gcc:14
```

From a selected DSA question, choose **Solve in StudyDesk**, write C code, enter stdin and run it. The editor includes line numbers, C syntax highlighting, indentation, local draft saving and keyboard shortcuts. This first integration executes user-supplied input. It does not claim an accepted/rejected verdict or hidden-test score: the existing question bank stores platform URLs, not problem statements or judge test data. A hidden-test judge needs a separately curated, licensed test set or a supported judge integration.
