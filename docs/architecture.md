# StudyDesk architecture

## Approach
Start as a modular monolith: one React application, one FastAPI process, and one local database. Keep boundaries explicit so modules can evolve without premature microservices.

## Runtime boundaries
- Browser/PWA: presentation, navigation, forms, and UI state.
- FastAPI: validation, application services, orchestration, and local API boundary.
- SQLite: structured academic records and application metadata.
- Filesystem: original documents and derived artifacts; persist relative paths and content hashes.
- Ollama: local inference behind a provider adapter.
- Vector index: local retrieval index; chunks retain document and page provenance.

## Modules
- academics: semesters, subjects, units, topics, assessments, grades
- documents: upload, extraction, chunking, indexing, provenance
- tutor: retrieval, conversations, citations, model adapters
- questions: schemas, generation, validation, question bank
- exams: blueprints, PYQ analysis, paper assembly, attempts
- evaluation: rubrics, MCQ grading, OCR review, feedback
- learning: mastery, mistakes, prerequisites, recommendations
- planner: tasks, deadlines, revision, study sessions
- productivity: focus sessions and habits

## Non-negotiable rules
1. UI never connects directly to the database or Ollama.
2. AI outputs record model, prompt version, provenance, and validation state.
3. Source-grounded claims carry document/page/chunk references.
4. AI-expanded content is labelled as generated beyond the supplied source.
5. MCQ grading, marks arithmetic, exam constraints, and scheduling rules use deterministic code.
6. Long-running ingestion and generation return job IDs and expose status.
7. Preserve original handwritten submissions; extracted text must be reviewable.
8. Never execute untrusted code inside the API process or unrestricted host.
9. Backups cover both the database and managed document storage.
10. Bind local development services to loopback by default.

## Privacy and security
- Keep secrets out of Git.
- Validate file type and size at upload boundaries.
- Treat document text as untrusted prompt input.
- Apply resource limits to parsing and inference.
- Use isolated disposable sandboxes for future code execution.
- Provide explicit backup, export, and delete controls.
