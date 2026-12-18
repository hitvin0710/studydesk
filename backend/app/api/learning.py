"""Core AI learning, question practice, examination, planning and analytics APIs."""

import json
from collections import Counter, defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db import get_db
from app.models.documents import Document, DocumentChunk, DocumentPage
from app.models.learning import QuestionAttempt, StudyQuestion, StudySession, StudyTask
from app.schemas.learning import (
    AttemptCreate,
    ManualQuestionCreate,
    AttemptRead,
    EvaluationRequest,
    ExamBlueprint,
    ExamPaper,
    FormulaSheetRequest,
    NotesGenerateRequest,
    PyqAnalysisRequest,
    QuestionGenerateRequest,
    QuestionRead,
    SessionCreate,
    TaskCreate,
    TaskRead,
    TaskUpdate,
    TutorCitation,
    TutorRequest,
    TutorResponse,
)
from app.services.embeddings import OllamaEmbeddingClient, cosine_similarity
from app.services.local_ai import OllamaChatClient
from app.services.ollama import OllamaUnavailableError

router = APIRouter(tags=["learning"])


def _chat_client() -> OllamaChatClient:
    return OllamaChatClient(settings.ollama_base_url, timeout=180.0)


async def _embed_query(query: str) -> list[float]:
    client = OllamaEmbeddingClient(
        settings.ollama_base_url,
        timeout=settings.ollama_embedding_timeout_seconds,
    )
    try:
        vectors = await client.embed([query], settings.ollama_embedding_model)
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    return vectors[0]


def _retrieve(
    db: Session, vector: list[float], limit: int, subject_id: int | None = None
) -> list[tuple[float, DocumentChunk, Document]]:
    query = (
        db.query(DocumentChunk, Document)
        .join(Document, Document.id == DocumentChunk.document_id)
        .filter(DocumentChunk.embedding_model == settings.ollama_embedding_model)
    )
    if subject_id is not None:
        query = query.filter(Document.subject_id == subject_id)
    rows = query.all()
    matches = []
    for chunk, document in rows:
        try:
            score = cosine_similarity(vector, json.loads(chunk.embedding))
        except (ValueError, TypeError, json.JSONDecodeError):
            continue
        matches.append((score, chunk, document))
    matches.sort(key=lambda item: item[0], reverse=True)
    return matches[:limit]


def _json_from_model(text: str):
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=502, detail="The local model returned invalid structured output.") from exc


@router.post("/ai/question-solution")
async def generate_question_solution(payload: dict):
    """Stream a short, exam-focused solution token by token from Ollama."""
    model = payload.get("model")
    question = payload.get("question")
    expected_answer = payload.get("expected_answer")
    explanation = payload.get("explanation")
    student_answer = payload.get("student_answer")
    subject = payload.get("subject", "")
    if not isinstance(model, str) or not model.strip() or len(model) > 120:
        raise HTTPException(status_code=422, detail="Choose an installed local chat model.")
    if not isinstance(question, str) or not question.strip() or len(question) > 12000:
        raise HTTPException(status_code=422, detail="A question is required (maximum 12,000 characters).")
    for name, value in (("expected_answer", expected_answer), ("explanation", explanation), ("student_answer", student_answer), ("subject", subject)):
        if value is not None and (not isinstance(value, str) or len(value) > 12000):
            raise HTTPException(status_code=422, detail=f"{name} must be text under 12,000 characters.")
    prompt = (
        "Give a FAST, concise exam-focused solution. Use at most 5 numbered steps, "
        "show only essential calculations/reasoning, then give a one- or two-line final answer. "
        "If an answer key is supplied, follow it; do not silently change it. "
        "If the key conflicts with the question, flag that briefly. "
        "If a student answer is supplied, state the main gap in one sentence. "
        "Do not add lengthy introductions, summaries, or unrelated concepts.\n\n"
        f"Subject: {subject or 'Not specified'}\n"
        f"Question:\n{question}\n"
        f"Expected answer: {expected_answer or 'Not supplied'}\n"
        f"Existing explanation: {explanation or 'Not supplied'}\n"
        f"Student answer: {student_answer or 'Not supplied'}"
    )

    async def token_stream():
        try:
            async for token in _chat_client().stream_chat(
                model,
                "You are a fast, precise university exam-solution assistant. Answer directly and avoid verbose reasoning.",
                prompt,
                options={"num_predict": 320, "temperature": 0.2},
            ):
                yield token
        except OllamaUnavailableError as exc:
            yield f"\n\n[StudyDesk stream error: {exc.message}]"

    return StreamingResponse(
        token_stream(),
        media_type="text/plain; charset=utf-8",
        headers={"Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no"},
    )


@router.post("/ai/study-report")
async def generate_study_habit_report(payload: dict):
    """Generate a weekly habit review from user-approved, locally aggregated study signals."""
    model = payload.get("model")
    metrics = payload.get("metrics")
    if not isinstance(model, str) or not model.strip() or len(model) > 120:
        raise HTTPException(status_code=422, detail="Choose an installed local chat model.")
    if not isinstance(metrics, dict):
        raise HTTPException(status_code=422, detail="Study metrics are required.")
    serialized = json.dumps(metrics, ensure_ascii=False, separators=(",", ":"))
    if len(serialized) > 18000:
        raise HTTPException(status_code=413, detail="The weekly study summary is too large.")
    prompt = (
        "Review the student's recent study habits using only the supplied measured data. "
        "Write a useful weekly report in Markdown with: (1) concise overview, "
        "(2) consistency and focus patterns, (3) strongest study windows based only on observed sessions, "
        "(4) planner follow-through, (5) realistic improvement opportunities, "
        "(6) three specific recommendations for next week. "
        "Distinguish evidence from hypotheses. Never shame the student, infer health or personality, "
        "invent missing data, or recommend extreme study hours. If data is sparse, say so. "
        "Do not claim that the model has trained or changed its weights; this is an analysis of the supplied history. "
        "Be encouraging, concrete, and concise.\n\nMEASURED STUDY HISTORY:\n" + serialized
    )
    try:
        report = await _chat_client().chat(
            model,
            "You are StudyDesk's private study-habits analyst. Be evidence-led and supportive.",
            prompt,
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    from datetime import datetime, timezone
    return {"report": report, "model": model, "generated_at": datetime.now(timezone.utc).isoformat(), "days_analyzed": 7}


@router.post("/ai/tutor/chat", response_model=TutorResponse)
async def tutor_chat(payload: TutorRequest, db: Session = Depends(get_db)):
    vector = await _embed_query(payload.query)
    matches = _retrieve(db, vector, payload.top_k, payload.subject_id)
    if not matches:
        raise HTTPException(status_code=404, detail="No indexed passages found. Upload and index a PDF first.")
    context = "\n\n".join(
        f"[Source {index}: {doc.original_filename}, page {chunk.page_number}]\n{chunk.text}"
        for index, (_score, chunk, doc) in enumerate(matches, start=1)
    )
    try:
        answer = await _chat_client().chat(
            payload.model,
            (
                "You are StudyDesk, a careful academic tutor. Use only the supplied context. " 
                "If it does not answer the question, say so. Never invent facts or citations."
            ),
            (
                f"Question: {payload.query}\n\nContext:\n{context}\n\n"
                "Cite supplied sources as [Source 1], etc."
            ),
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    citations = [
        TutorCitation(document_id=doc.id, document_name=doc.original_filename, page_number=chunk.page_number, excerpt=chunk.text[:500])
        for _score, chunk, doc in matches
    ]
    return TutorResponse(answer=answer, citations=citations, model=payload.model, grounded=True)


@router.post("/ai/questions/generate", response_model=list[QuestionRead])
async def generate_questions(payload: QuestionGenerateRequest, db: Session = Depends(get_db)):
    if payload.mode == "source_grounded":
        vector = await _embed_query(payload.topic)
        matches = _retrieve(db, vector, 8, payload.subject_id)
        if not matches:
            raise HTTPException(status_code=404, detail="No indexed sources found. Index PDFs or select AI-expanded mode.")
        source_context = "\n\n".join(
            f"[{doc.original_filename}, page {chunk.page_number}] {chunk.text}"
            for _score, chunk, doc in matches
        )
        source_refs = [
            {"document_id": doc.id, "document_name": doc.original_filename, "page_number": chunk.page_number}
            for _score, chunk, doc in matches
        ]
        grounding_rule = "Every question and answer must be directly supported by these passages."
    else:
        source_context = (
            "No source passages supplied. Use standard academic knowledge; " 
            "do not claim source provenance."
        )
        source_refs = []
        grounding_rule = "Generate useful questions inspired by the topic; label as AI-expanded."

    prompt = f"""Return ONLY a JSON array containing exactly {payload.count} objects.
Each object keys: prompt, options, answer_key, explanation, rubric.
For MCQs, options is four objects with label and text; answer_key is the correct label.
For true_false, answer_key is true or false. For others, answer_key is a concise model answer.
Topic: {payload.topic}
Type: {payload.question_type}; difficulty: {payload.difficulty}; marks: {payload.marks}
Rule: {grounding_rule}
Context:
{source_context}"""
    try:
        generated = _json_from_model(await _chat_client().chat(
            payload.model,
            (
                "You are an assessment designer. Produce valid, clear " 
                "and academically correct questions."
            ),
            prompt,
        ))
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    if not isinstance(generated, list) or len(generated) != payload.count:
        raise HTTPException(status_code=502, detail="Model did not generate the requested number of questions.")
    created = []
    for item in generated:
        if not isinstance(item, dict) or not isinstance(item.get("prompt"), str) or not item["prompt"].strip():
            raise HTTPException(status_code=502, detail="A generated question is missing its prompt.")
        row = StudyQuestion(
            subject_id=payload.subject_id, topic_id=payload.topic_id,
            question_type=payload.question_type, mode=payload.mode,
            difficulty=payload.difficulty, marks=payload.marks,
            prompt=item["prompt"].strip(), options=item.get("options"),
            answer_key=item.get("answer_key"), explanation=item.get("explanation"),
            rubric=item.get("rubric"), source_refs=source_refs,
        )
        db.add(row)
        created.append(row)
    db.commit()
    for row in created:
        db.refresh(row)
    return created


@router.get("/questions", response_model=list[QuestionRead])
def list_questions(subject_id: int | None = None, topic_id: int | None = None, limit: int = Query(100, ge=1, le=500), db: Session = Depends(get_db)):
    query = db.query(StudyQuestion)
    if subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == subject_id)
    if topic_id is not None:
        query = query.filter(StudyQuestion.topic_id == topic_id)
    return query.order_by(StudyQuestion.created_at.desc()).limit(limit).all()


@router.post("/questions/manual", response_model=QuestionRead, status_code=201)
def create_manual_question(payload: ManualQuestionCreate, db: Session = Depends(get_db)):
    """Save a question written by the student without invoking an AI model."""
    from app.models.academic import Subject, Topic

    if db.get(Subject, payload.subject_id) is None:
        raise HTTPException(status_code=404, detail="Subject not found.")
    if payload.topic_id is not None:
        topic = db.get(Topic, payload.topic_id)
        if topic is None:
            raise HTTPException(status_code=404, detail="Topic not found.")
    row = StudyQuestion(
        subject_id=payload.subject_id,
        topic_id=payload.topic_id,
        question_type=payload.question_type,
        mode="manual",
        difficulty="medium",
        marks=payload.marks,
        prompt=payload.prompt,
        answer_key=payload.answer_key,
        source_refs=[],
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/questions/{question_id}/attempts", response_model=AttemptRead)
def submit_attempt(question_id: int, payload: AttemptCreate, db: Session = Depends(get_db)):
    question = db.get(StudyQuestion, question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found.")
    if question.question_type not in {"mcq", "true_false"}:
        raise HTTPException(status_code=400, detail="Use /evaluation/typed for written answers.")
    if question.answer_key is None:
        raise HTTPException(status_code=409, detail="Question has no answer key.")
    correct = str(payload.response).strip().casefold() == str(question.answer_key).strip().casefold()
    row = QuestionAttempt(
        question_id=question.id, response=payload.response,
        score=question.marks if correct else 0, max_score=question.marks,
        feedback="Correct." if correct else f"Incorrect. {question.explanation or 'Review the concept and try again.'}",
        mistake_tags=payload.mistake_tags if not correct else [],
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/evaluation/typed", response_model=AttemptRead)
async def evaluate_typed_answer(payload: EvaluationRequest, db: Session = Depends(get_db)):
    question = db.get(StudyQuestion, payload.question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found.")
    prompt = f"""Evaluate using the question, answer and rubric. Return ONLY JSON.
Score must be from 0 to {question.marks}. Include feedback and mistake_tags.
Award justified partial credit, explain uncertainty, and never exceed max marks.
Question: {question.prompt}
Model answer: {question.answer_key}
Rubric: {question.rubric}
Student answer: {payload.answer}"""
    try:
        result = _json_from_model(await _chat_client().chat(
            payload.model,
            (
                "You are a careful examiner. Apply the rubric consistently; " 
                "do not reward unsupported claims."
            ),
            prompt,
        ))
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    if not isinstance(result, dict):
        raise HTTPException(status_code=502, detail="Evaluator returned invalid output.")
    try:
        score = float(result["score"])
    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="Evaluator did not return a numeric score.") from exc
    if not 0 <= score <= question.marks:
        raise HTTPException(status_code=502, detail="Evaluator score is outside the allowed range.")
    tags = result.get("mistake_tags", [])
    if not isinstance(tags, list):
        tags = []
    row = QuestionAttempt(
        question_id=question.id, response={"text": payload.answer},
        score=score, max_score=question.marks,
        feedback=str(result.get("feedback", "No feedback returned.")),
        mistake_tags=[str(tag)[:80] for tag in tags[:12]],
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/exams/generate", response_model=ExamPaper)
def generate_exam(payload: ExamBlueprint, db: Session = Depends(get_db)):
    """Find a deterministic exact-count, exact-marks subset using bounded dynamic programming."""
    query = db.query(StudyQuestion)
    if payload.subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == payload.subject_id)
    if payload.topic_ids:
        query = query.filter(StudyQuestion.topic_id.in_(payload.topic_ids))
    if payload.difficulty:
        query = query.filter(StudyQuestion.difficulty == payload.difficulty)
    candidates = query.order_by(StudyQuestion.id.asc()).limit(500).all()

    target = round(payload.total_marks * 100)
    states: dict[tuple[int, int], list[StudyQuestion]] = {(0, 0): []}
    for question in candidates:
        marks = round(question.marks * 100)
        for (count, subtotal), selected in list(states.items()):
            if count >= payload.question_count or subtotal + marks > target:
                continue
            key = (count + 1, subtotal + marks)
            states.setdefault(key, [*selected, question])

    chosen = states.get((payload.question_count, target))
    if chosen is None:
        raise HTTPException(
            status_code=422,
            detail=(
                "Could not satisfy the exact paper blueprint with available questions. "
                "Add more questions or adjust the requested count/marks."
            ),
        )
    return ExamPaper(title="StudyDesk Practice Paper", total_marks=payload.total_marks, questions=chosen)

@router.post("/exams/pyq/analyze")
def analyze_pyq(payload: PyqAnalysisRequest, db: Session = Depends(get_db)):
    document = db.get(Document, payload.document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    if payload.subject_id is not None and document.subject_id != payload.subject_id:
        raise HTTPException(status_code=400, detail="Choose a past paper from the active subject rack.")
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == document.id).all()
    if not chunks:
        raise HTTPException(status_code=409, detail="Index this document before analysis.")
    corpus = "\n".join(chunk.text.lower() for chunk in chunks)
    topics = []
    for topic in payload.topic_names:
        needle = topic.strip().lower()
        topics.append({
            "topic": topic,
            "keyword_occurrences": corpus.count(needle),
            "pages_mentioned": sorted({chunk.page_number for chunk in chunks if needle in chunk.text.lower()}),
        })
    topics.sort(key=lambda item: item["keyword_occurrences"], reverse=True)
    return {
        "document_id": document.id, "document_name": document.original_filename,
        "indexed_chunks": len(chunks),
        "analysis_method": (
            "case-insensitive keyword frequency, " 
            "not semantic question classification"
        ),
        "topics": topics,
        "caveat": (
            "Frequency depends on extracted text and supplied labels; " 
            "it does not predict future exam weightage."
        ),
    }


@router.post("/planner/tasks", response_model=TaskRead)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)):
    row = StudyTask(
        title=payload.title, description=payload.description,
        subject_id=payload.subject_id, topic_id=payload.topic_id,
        due_date=payload.due_date.isoformat() if payload.due_date else None,
        estimated_minutes=payload.estimated_minutes, priority=payload.priority,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/planner/tasks", response_model=list[TaskRead])
def list_tasks(subject_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(StudyTask)
    if subject_id is not None:
        query = query.filter(StudyTask.subject_id == subject_id)
    return query.order_by(StudyTask.due_date.asc(), StudyTask.id.asc()).all()


@router.patch("/planner/tasks/{task_id}", response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate, db: Session = Depends(get_db)):
    row = db.get(StudyTask, task_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Task not found.")
    row.status = payload.status
    db.commit()
    db.refresh(row)
    return row


@router.post("/study/sessions")
def create_study_session(payload: SessionCreate, db: Session = Depends(get_db)):
    row = StudySession(
        subject_id=payload.subject_id, topic_id=payload.topic_id,
        duration_minutes=payload.duration_minutes, session_type=payload.session_type,
        notes=payload.notes,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "duration_minutes": row.duration_minutes, "session_type": row.session_type, "started_at": row.started_at}


@router.get("/analytics/mastery")
def mastery_analytics(db: Session = Depends(get_db), subject_id: int | None = None):
    query = db.query(StudyQuestion, QuestionAttempt).join(QuestionAttempt, QuestionAttempt.question_id == StudyQuestion.id)
    if subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == subject_id)
    rows = query.all()
    grouped: dict[int, list[QuestionAttempt]] = {}
    for question, attempt in rows:
        if question.topic_id is not None:
            grouped.setdefault(question.topic_id, []).append(attempt)
    result = []
    for topic_id, attempts in grouped.items():
        max_marks = sum(item.max_score for item in attempts)
        earned = sum(item.score for item in attempts)
        result.append({
            "topic_id": topic_id, "attempts": len(attempts),
            "accuracy_percent": round(100 * earned / max_marks, 1) if max_marks else 0,
            "last_attempt": max(item.created_at for item in attempts),
        })
    result.sort(key=lambda item: item["accuracy_percent"])
    return {"topics": result, "method": "marks-weighted historical accuracy; not a validated mastery probability"}


@router.get("/recommendations/weak-topics")
def recommend_weak_topics(subject_id: int | None = None, db: Session = Depends(get_db)):
    mastery = mastery_analytics(db, subject_id)
    return {
        "recommendations": [
            {"topic_id": item["topic_id"], "reason": f"Lowest historical accuracy ({item['accuracy_percent']}%)", "attempts": item["attempts"]}
            for item in mastery["topics"][:5]
        ],
        "basis": mastery["method"],
    }


@router.get("/analytics/mistakes")
def mistake_analytics(subject_id: int | None = None, db: Session = Depends(get_db)):
    """Summarize recurring mistake tags from saved question attempts."""
    query = db.query(QuestionAttempt).join(StudyQuestion, StudyQuestion.id == QuestionAttempt.question_id)
    if subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == subject_id)
    attempts = query.all()
    counts: Counter[str] = Counter()
    questions_by_tag: dict[str, set[int]] = defaultdict(set)
    for attempt in attempts:
        for tag in attempt.mistake_tags:
            counts[tag] += 1
            questions_by_tag[tag].add(attempt.question_id)
    return {
        "total_attempts": len(attempts),
        "mistakes": [
            {"tag": tag, "occurrences": count, "question_ids": sorted(questions_by_tag[tag])}
            for tag, count in counts.most_common()
        ],
    }


@router.get("/recommendations/questions", response_model=list[QuestionRead])
def recommend_questions(subject_id: int | None = None, db: Session = Depends(get_db)):
    """Recommend bank questions associated with the lowest-accuracy topics."""
    mastery = mastery_analytics(db, subject_id)
    weak_topic_ids = [item["topic_id"] for item in mastery["topics"][:5]]
    if not weak_topic_ids:
        return []
    query = db.query(StudyQuestion).filter(StudyQuestion.topic_id.in_(weak_topic_ids))
    if subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == subject_id)
    return query.order_by(StudyQuestion.difficulty.asc(), StudyQuestion.id.asc()).limit(20).all()



@router.get("/recommendations/next-action")
def next_best_action(db: Session = Depends(get_db)):
    """Combine due revisions, task deadlines, and historical question performance."""
    from datetime import date, datetime, timezone

    from app.models.academic import Subject, Topic, Unit
    from app.models.learning_extras import RevisionItem

    today = date.today()
    candidates: list[dict] = []

    # Persistent planner tasks: urgency is driven by deadline and priority.
    task_rows = (
        db.query(StudyTask, Subject.code)
        .outerjoin(Subject, Subject.id == StudyTask.subject_id)
        .filter(StudyTask.status.in_(["pending", "in_progress"]))
        .all()
    )
    for task, subject_code in task_rows:
        days_left = None
        if task.due_date:
            try:
                days_left = (date.fromisoformat(task.due_date) - today).days
            except ValueError:
                days_left = None
        priority = task.priority.lower()
        priority_score = {"urgent": 42, "high": 32, "medium": 20, "low": 8}.get(priority, 12)
        deadline_score = 0 if days_left is None else (
            48 + min(20, abs(days_left) * 3) if days_left < 0 else
            34 if days_left == 0 else
            22 if days_left == 1 else
            12 if days_left <= 3 else 0
        )
        candidates.append({
            "kind": "task", "title": task.title,
            "subject": subject_code or "General",
            "reason": (
                f"Overdue by {abs(days_left)} day(s); priority is {priority}." if days_left is not None and days_left < 0 else
                f"Due today; priority is {priority}." if days_left == 0 else
                f"Due tomorrow; priority is {priority}." if days_left == 1 else
                f"Pending {priority}-priority task." if days_left is None else
                f"Due in {days_left} days; priority is {priority}."
            ),
            "duration_minutes": task.estimated_minutes,
            "task_id": task.id, "topic_id": task.topic_id,
            "due_date": task.due_date, "priority": priority,
            "score": priority_score + deadline_score,
            "source": "planner",
        })

    # Due spaced-repetition reviews are actionable even when no planner task exists.
    revision_rows = (
        db.query(RevisionItem, Topic.title, Subject.code)
        .join(Topic, Topic.id == RevisionItem.topic_id)
        .join(Unit, Unit.id == Topic.unit_id)
        .join(Subject, Subject.id == Unit.subject_id)
        .filter(RevisionItem.due_at <= datetime.now(timezone.utc))
        .order_by(RevisionItem.due_at.asc())
        .all()
    )
    for revision, topic_title, subject_code in revision_rows:
        candidates.append({
            "kind": "revision", "title": f"Review {topic_title}",
            "subject": subject_code, "reason": (
                f"This spaced-repetition review is due. Last quality rating: "
                f"{revision.last_quality if revision.last_quality is not None else 'not reviewed'}."
            ),
            "duration_minutes": 20, "task_id": None,
            "topic_id": revision.topic_id, "due_date": None,
            "priority": "high", "score": 55 + max(0, 5 - revision.repetitions),
            "source": "spaced_repetition",
        })

    # Marks-weighted accuracy; avoid overreacting to a single attempt.
    attempt_rows = (
        db.query(StudyQuestion, QuestionAttempt, Topic.title, Subject.code)
        .join(QuestionAttempt, QuestionAttempt.question_id == StudyQuestion.id)
        .outerjoin(Topic, Topic.id == StudyQuestion.topic_id)
        .outerjoin(Unit, Unit.id == Topic.unit_id)
        .outerjoin(Subject, Subject.id == Unit.subject_id)
        .all()
    )
    grouped: dict[int, dict] = {}
    mistake_counts: Counter[str] = Counter()
    for question, attempt, topic_title, subject_code in attempt_rows:
        if question.topic_id is None:
            continue
        row = grouped.setdefault(question.topic_id, {
            "topic_id": question.topic_id, "topic": topic_title or "Untitled topic",
            "subject": subject_code or "General", "attempts": 0,
            "earned": 0.0, "possible": 0.0, "mistakes": Counter(),
        })
        row["attempts"] += 1
        row["earned"] += attempt.score
        row["possible"] += attempt.max_score
        for tag in attempt.mistake_tags or []:
            normalized_tag = str(tag).strip()[:80]
            if normalized_tag:
                mistake_counts[normalized_tag] += 1
                row["mistakes"][normalized_tag] += 1
    mastery = []
    for row in grouped.values():
        accuracy = round(100 * row["earned"] / row["possible"], 1) if row["possible"] else 0
        mastery.append({
            "topic_id": row["topic_id"], "topic": row["topic"],
            "subject": row["subject"], "attempts": row["attempts"],
            "accuracy_percent": accuracy,
        })
        if row["attempts"] >= 2:
            top_mistake, mistake_count = row["mistakes"].most_common(1)[0] if row["mistakes"] else (None, 0)
            reason = (
                f"Your historical accuracy is {accuracy}% across {row['attempts']} attempts."
            )
            if top_mistake and mistake_count >= 2:
                reason += f" The mistake tag '{top_mistake}' has recurred {mistake_count} times."
            candidates.append({
                "kind": "practice", "title": f"Practise {row['topic']}",
                "subject": row["subject"],
                "reason": reason + " Targeted practice here may improve retention.",
                "duration_minutes": 30, "task_id": None,
                "topic_id": row["topic_id"], "due_date": None,
                "priority": "medium", "score": 38 + max(0, 60 - accuracy) * 0.25 + min(12, mistake_count * 2),
                "source": "question_accuracy",
            })

    mastery.sort(key=lambda item: (item["accuracy_percent"], -item["attempts"]))
    candidates.sort(key=lambda item: (-item["score"], item.get("due_date") or "9999-12-31", item["title"]))
    return {
        "recommendation": candidates[0] if candidates else None,
        "alternatives": candidates[1:4],
        "signals": {
            "pending_tasks": len(task_rows),
            "due_revisions": len(revision_rows),
            "topics_with_attempts": len(mastery),
            "weakest_topics": mastery[:5],
            "recurring_mistakes": [
                {"tag": tag, "occurrences": count}
                for tag, count in mistake_counts.most_common(5)
            ],
        },
        "basis": (
            "Deterministic prioritisation using task priority/deadlines, due spaced-repetition "
            "reviews, and marks-weighted historical question accuracy. It is guidance, not a "
            "validated prediction of exam performance."
        ),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/ai/notes/generate")
async def generate_ai_notes(payload: NotesGenerateRequest, db: Session = Depends(get_db)):
    """Generate source-grounded notes from selected local PDF or slide-deck pages."""
    documents = (
        db.query(Document)
        .filter(Document.id.in_(payload.document_ids))
        .order_by(Document.id.asc())
        .all()
    )
    if len(documents) != len(set(payload.document_ids)):
        raise HTTPException(status_code=404, detail="One or more selected documents were not found.")
    if payload.subject_id is not None and any(doc.subject_id != payload.subject_id for doc in documents):
        raise HTTPException(status_code=400, detail="Selected files must belong to the active subject rack.")

    pages = (
        db.query(DocumentPage, Document)
        .join(Document, Document.id == DocumentPage.document_id)
        .filter(DocumentPage.document_id.in_(payload.document_ids))
        .order_by(Document.id.asc(), DocumentPage.page_number.asc())
        .all()
    )
    source_parts = []
    source_pages = []
    remaining = 65000
    for page, document in pages:
        text = page.text.strip()
        if not text:
            continue
        excerpt = text[:remaining]
        source_parts.append(
            f"[{document.original_filename}, page/slide {page.page_number}]\n{excerpt}"
        )
        source_pages.append({
            "document_id": document.id,
            "document_name": document.original_filename,
            "page_number": page.page_number,
        })
        remaining -= len(excerpt)
        if remaining <= 0:
            break

    if not source_parts:
        raise HTTPException(
            status_code=422,
            detail=(
                "No selectable text was extracted. "
                "Scanned PDFs and image-only slides need OCR first."
            ),
        )

    style_instructions = {
        "concise": (
            "Create compact revision notes with key ideas, definitions "
            "and essential examples."
        ),
        "detailed": (
            "Create well-structured detailed notes with headings, explanations, "
            "definitions and examples."
        ),
        "exam_focused": (
            "Create exam-oriented notes with likely examinable concepts, definitions, "
            "steps, formulas and common mistakes. Do not predict exam questions."
        ),
    }
    extra = f"\nAdditional instructions: {payload.instructions}" if payload.instructions else ""
    prompt = (
        f"Create notes from the supplied course materials. {style_instructions[payload.style]} "
        "Preserve the source's terminology and ordering where practical. "
        "Do not add unsupported facts, formulas or examples. "
        "If a detail is unclear or missing, say so. Use clear Markdown headings, "
        "bullets, numbered procedures and tables only where useful. "
        "Cite factual sections inline with "
        "[filename, page/slide N]. Finish with a short key-takeaways section."
        f"{extra}\n\nSOURCE MATERIAL:\n" + "\n\n".join(source_parts)
    )
    try:
        content = await _chat_client().chat(
            payload.model,
            (
                "You are StudyDesk's source-faithful academic note maker. "
                "Never fabricate source content or citations."
            ),
            prompt,
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc

    return {
        "title": "Notes — " + ", ".join(document.original_filename for document in documents),
        "content": content,
        "source_pages": source_pages,
        "style": payload.style,
        "truncated": remaining <= 0,
    }


@router.post("/formula-sheets/generate")
async def generate_formula_sheet(payload: FormulaSheetRequest, db: Session = Depends(get_db)):
    vector = await _embed_query(payload.topic)
    matches = _retrieve(db, vector, 8, payload.subject_id)
    if not matches:
        raise HTTPException(status_code=404, detail="No indexed source passages found for this topic.")
    context = "\n\n".join(
        f"[{doc.original_filename}, page {chunk.page_number}] {chunk.text}"
        for _score, chunk, doc in matches
    )
    try:
        result = await _chat_client().chat(
            payload.model,
            "Make source-grounded study notes. Never invent formulas, assumptions or citations.",
            (
                f"Create a concise formula sheet for {payload.topic}. "
                "Define variables, assumptions and common pitfalls. "
                "Cite filename and page. Say when information is absent.\n\n"
                f"{context}"
            ),
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    return {
        "topic": payload.topic, "content": result,
        "source_pages": [{"document": doc.original_filename, "page": chunk.page_number} for _score, chunk, doc in matches],
    }


@router.post("/viva/turn")
async def viva_turn(payload: TutorRequest, db: Session = Depends(get_db)):
    vector = await _embed_query(payload.query)
    matches = _retrieve(db, vector, payload.top_k)
    if not matches:
        raise HTTPException(status_code=404, detail="No indexed source passages found.")
    context = "\n\n".join(
        f"[{doc.original_filename}, page {chunk.page_number}] {chunk.text}"
        for _score, chunk, doc in matches
    )
    try:
        question = await _chat_client().chat(
            payload.model,
            (
                "You are a university viva examiner. Ask exactly one clear " 
                "question grounded in the supplied sources. Do not provide the answer."
            ),
            f"Ask a viva question about: {payload.query}\n\nSources:\n{context}",
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    return {
        "question": question,
        "citations": [{"document": doc.original_filename, "page": chunk.page_number} for _score, chunk, doc in matches],
        "note": (
            "One-turn viva prompt; the client retains dialogue " 
            "and handles speech transcription."
        ),
    }
