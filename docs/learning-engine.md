# StudyDesk learning engine

## Current integrated workflows

### Source ingestion and retrieval
1. Upload a PDF or PowerPoint (`.pptx`) file using `POST /api/v1/documents`.
2. PDF page text or PowerPoint slide text is extracted locally and stored with page/slide numbers.
3. Index extracted text using `POST /api/v1/documents/{id}/index`.
4. StudyDesk chunks text with overlap, embeds each chunk with the local Ollama embedding model and stores the vector plus source-page metadata in SQLite.
5. Search passages using `GET /api/v1/documents/search?q=...`.
6. Ask the tutor using `POST /api/v1/ai/tutor/chat`; the response includes retrieved source pages.
7. Generate notes from selected source files using `POST /api/v1/ai/notes/generate`. Choose concise, detailed or exam-focused style; the endpoint returns source page/slide references. The frontend saves generated notes to the local notes library.

The first retrieval implementation scans the stored vectors and computes cosine similarity in-process. It is suitable for a personal prototype and can later be replaced with an ANN index.

### Question practice
- `POST /api/v1/ai/questions/generate` supports source-grounded and AI-expanded modes.
- Generated items are saved in `study_questions`.
- `GET /api/v1/questions` lists the question bank.
- `POST /api/v1/questions/{id}/attempts` deterministically grades MCQ and true/false items.
- `POST /api/v1/evaluation/typed` uses the selected local Ollama model to assess written answers against the stored answer and rubric.

AI-generated items must be reviewed before formal use. Source-grounded means the prompt is built from retrieved passages; it is not a proof of correctness. The UI displays source metadata where available.

### Examination and PYQ workflows
- `POST /api/v1/exams/generate` assembles a paper from existing question-bank entries and enforces exact question count and total marks.
- `POST /api/v1/exams/pyq/analyze` counts supplied topic phrases in indexed extracted text and reports pages containing them.

PYQ analysis is deliberately labelled keyword-frequency analysis. It is not yet a full OCR-aware question-boundary parser or semantic topic classifier. The output must not be interpreted as a prediction of future exam weightage.

### Planning and analytics
- `POST /api/v1/planner/tasks`, `GET /api/v1/planner/tasks`, and `PATCH /api/v1/planner/tasks/{id}` manage study tasks.
- `POST /api/v1/study/sessions` records study/revision/practice/break time.
- `GET /api/v1/analytics/mastery` calculates marks-weighted historical accuracy per topic.
- `GET /api/v1/recommendations/weak-topics` lists the lowest historical accuracy topics.
- `POST /api/v1/formula-sheets/generate` produces source-grounded formula notes.
- `POST /api/v1/viva/turn` produces one source-grounded oral-revision question.

The current mastery value is descriptive historical accuracy, not a validated probability of retention. The viva endpoint creates one turn; speech recognition, session persistence and spoken-answer evaluation remain future work.

## Local models

- Embeddings default to `nomic-embed-text`.
- Chat endpoints accept an explicit model name. Use `GET /api/v1/ai/ollama/models` to discover installed models.
- All AI calls go to the configured local Ollama URL. No cloud model provider is used.

## Important prototype limitations

The following capabilities are not production-ready and are intentionally not represented as complete:
- OCR for scanned PDFs, handwritten answers, mathematical notation recognition.
- Full PYQ question segmentation, robust semantic topic classification, and sample-confidence modelling.
- Exam attempt lifecycle, timed autosave, randomized section rules, and paper persistence.
- Human-reviewed grading workflows and calibrated evaluation confidence.
- Spaced-repetition scheduler, validated knowledge-tracing model, prerequisite graph authoring.
- Speech capture, transcription, multi-turn viva storage and scoring.
- Isolated programming execution. Never run student code in the FastAPI process or on the unrestricted host.
- Alembic schema migrations and automated backup/restore workflow.

The next engineering steps should prioritize migrations, transactional file/database lifecycle, OCR, persistent exam attempts, validated assessment pipelines, and end-to-end tests against real local Ollama models.


## Notes, concept relationships and spaced repetition

- Notes are stored in SQLite with optional subject/topic association and tags.
- Concepts and typed concept links are stored separately; the knowledge-graph endpoint returns nodes and edges.
- Revision items use a simple SM-2-style schedule. Recall quality is scored from 0 to 5; low-quality recall resets the repetition count and schedules an early review.
- This initial scheduler is intentionally transparent and deterministic. It is not yet calibrated to a user's forgetting curve.

## Frontend learning studio

The integrated Learning Studio provides controls for:
- Local source-grounded tutor chat with citations.
- Question generation, answer submission, and written-answer evaluation.
- Exact-mark practice-paper assembly from the question bank.
- Study task creation and completion.
- Keyword-frequency PYQ analysis.
- Source-grounded AI Notes Maker for PDF and PPTX files, formula-sheet generation and one-turn viva question generation.
- Personal notes, due revision items, and a basic concept graph overview.

The frontend groups workflows into Study tools, Question studio, Examinations, Planner and Progress. The exam builder supports subject and difficulty filters; planner tasks support subject association and priority. These flows still need hands-on validation with real course material and a local Ollama chat model.
