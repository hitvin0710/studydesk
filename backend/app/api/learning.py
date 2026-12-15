"""Core AI learning, question practice, examination, planning and analytics APIs."""

import json
from collections import Counter
from datetime import date
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db import get_db
from app.models.documents import Document, DocumentChunk
from app.models.learning import QuestionAttempt, StudyQuestion, StudySession, StudyTask
from app.schemas.learning import (
    AttemptCreate,
    AttemptRead,
    EvaluationRequest,
    ExamBlueprint,
    ExamPaper,
    FormulaSheetRequest,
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


def _retrieve(db: Session, vector: list[float], limit: int) -> list[tuple[float, DocumentChunk, Document]]:
    rows = (
        db.query(DocumentChunk, Document)
        .join(Document, Document.id == DocumentChunk.document_id)
        .filter(DocumentChunk.embedding_model == settings.ollama_embedding_model)
        .all()
    )
    matches = []
    for chunk, document in rows:
        try:
            score = cosine_similarity(vector, json.loads(chunk.embedding))
        except (ValueError, TypeError, json.JSONDecodeError):
            continue
        matches.append((score, chunk, document))
    matches.sort(key=lambda item: item[0], reverse=True)
    return matches[:limit]


def _json_from_model(text: str) -> Any:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=502,
            detail="The local model returned invalid structured output. Try again or use a different model.",
        ) from exc


@router.post("/ai/tutor/chat", response_model=TutorResponse)
async def tutor_chat(payload: TutorRequest, db: Session = Depends(get_db)):
    """Answer using locally retrieved source passages and return page citations."""
    vector = await _embed_query(payload.query)
    matches = _retrieve(db, vector, payload.top_k)
    if not matches:
        raise HTTPException(
            status_code=404,
            detail="No indexed document passages were found. Upload and index a PDF first.",
        )
    context = "\n\n".join(
        f"[Source {index}: {doc.original_filename}, page {chunk.page_number}]\n{chunk.text}"
        for index, (_score, chunk, doc) in enumerate(matches, start=1)
    )
    system = (
        "You are StudyDesk, a careful academic tutor. Answer using only the supplied source context. "
        "If the context does not contain the answer, say so explicitly. Do not invent facts, page numbers, "
        "quotes, or citations. Explain concepts clearly and distinguish direct source statements from inference."
    )
    prompt = f"Question: {payload.query}\n\nSource context:\n{context}\n\nCite sources inline as [Source 1], etc."
    try:
        answer = await _chat_client().chat(payload.model, system, prompt)
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    citations = [
        TutorCitation(
            document_id=doc.id,
            document_name=doc.original_filename,
            page_number=chunk.page_number,
            excerpt=chunk.text[:500],
        )
        for _score, chunk, doc in matches
    ]
    return TutorResponse(answer=answer, citations=citations, model=payload.model, grounded=True)


@router.post("/ai/questions/generate", response_model=list[QuestionRead])
async def generate_questions(payload: QuestionGenerateRequest, db: Session = Depends(get_db)):
    """Generate questions from retrieved pages or explicitly labelled expanded knowledge."""
    if payload.mode == "source_grounded":
        vector = await _embed_query(payload.topic)
        matches = _retrieve(db, vector, 8)
        if not matches:
            raise HTTPException(
                status_code=404,
                detail="No indexed source passages found for this topic. Index relevant PDFs or choose AI-expanded mode.",
            )
        source_context = "\n\n".join(
            f"[{doc.original_filename}, page {chunk.page_number}] {chunk.text}"
            for _score, chunk, doc in matches
        )
        source_refs = [
            {"document_id": doc.id, "document_name": doc.original_filename, "page_number": chunk.page_number}
            for _score, chunk, doc in matches
        ]
        grounding_rule = "Every question and answer must be directly supported by the source passages."
    else:
        source_context = "No source context is supplied. Use standard academic knowledge and label results as AI-expanded."
        source_refs = []
        grounding_rule = "Create useful questions inspired by the topic; do not claim they came from a source document."

    prompt = f"""Return ONLY a JSON array with exactly {payload.count} objects.
Each object must have keys: prompt, options, answer_key, explanation, rubric.
For MCQs, options must be an array of four objects with label and text; answer_key must be the correct label.
For true_false, answer_key must be true or false. For other types, answer_key must be a concise model answer.
Topic: {payload.topic}
Question type: {payload.question_type}
Difficulty: {payload.difficulty}
Marks per question: {payload.marks}
Rule: {grounding_rule}
Context:
{source_context}"""
    try:
        generated = _json_from_model(
            await _chat_client().chat(
                payload.model,
                "You are an assessment designer. Produce valid, unambiguous, academically correct structured questions.",
                prompt,
            )
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    if not isinstance(generated, list) or len(generated) != payload.count:
        raise HTTPException(status_code=502, detail="The model did not generate the requested number of questions.")
    created = []
    for item in generated:
        if not isinstance(item, dict) or not isinstance(item.get("prompt"), str) or not item["prompt"].strip():
            raise HTTPException(status_code=502, detail="A generated question was missing its prompt.")
        row = StudyQuestion(
            subject_id=payload.subject_id,
            topic_id=payload.topic_id,
            question_type=payload.question_type,
            mode=payload.mode,
            difficulty=payload.difficulty,
            marks=payload.marks,
            prompt=item["prompt"].strip(),
            options=item.get("options"),
            answer_key=item.get("answer_key"),
            explanation=item.get("explanation"),
            rubric=item.get("rubric"),
            source_refs=source_refs,
        )
        db.add(row)
        created.append(row)
    db.commit()
    for row in created:
        db.refresh(row)
    return created


@router.get("/questions", response_model=list[QuestionRead])
def list_questions(
    subject_id: int | None = None,
    topic_id: int | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    query = db.query(StudyQuestion)
    if subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == subject_id)
    if topic_id is not None:
        query = query.filter(StudyQuestion.topic_id == topic_id)
    return query.order_by(StudyQuestion.created_at.desc()).limit(limit).all()


@router.post("/questions/{question_id}/attempts", response_model=AttemptRead)
def submit_attempt(question_id: int, payload: AttemptCreate, db: Session = Depends(get_db)):
    """Grade MCQs and true/false deterministically; other answers require typed evaluation."""
    question = db.get(StudyQuestion, question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found.")
    if question.question_type not in {"mcq", "true_false"}:
        raise HTTPException(status_code=400, detail="Use POST /evaluation/typed for written answers.")
    if question.answer_key is None:
        raise HTTPException(status_code=409, detail="This question has no answer key and cannot be auto-graded.")
    expected = question.answer_key
    actual = payload.response
    correct = str(actual).strip().casefold() == str(expected).strip().casefold()
    row = QuestionAttempt(
        question_id=question.id,
        response=actual,
        score=question.marks if correct else 0,
        max_score=question.marks,
        feedback="Correct." if correct else f"Incorrect. Review the explanation: {question.explanation or 'No explanation was supplied.'}",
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
    prompt = f"""Evaluate the student's answer using the question, model answer and rubric.
Return ONLY JSON with: score (number between 0 and {question.marks}), feedback (string), mistake_tags (array of short strings).
Award partial credit where justified. Be conservative and explain uncertainty. Never exceed the maximum marks.
Question: {question.prompt}
Model answer: {question.answer_key}
Rubric: {question.rubric}
Student answer: {payload.answer}"""
    try:
        result = _json_from_model(
            await _chat_client().chat(
                payload.model,
                "You are a careful examiner. Apply the rubric consistently and do not reward unsupported claims.",
                prompt,
            )
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    if not isinstance(result, dict):
        raise HTTPException(status_code=502, detail="The evaluator returned an invalid result.")
    try:
        score = float(result["score"])
    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="The evaluator did not return a numeric score.") from exc
    if score < 0 or score > question.marks:
        raise HTTPException(status_code=502, detail="The evaluator returned a score outside the allowed range.")
    tags = result.get("mistake_tags", [])
    if not isinstance(tags, list):
        tags = []
    row = QuestionAttempt(
        question_id=question.id,
        response={"text": payload.answer},
        score=score,
        max_score=question.marks,
        feedback=str(result.get("feedback", "No feedback returned.")),
        mistake_tags=[str(tag)[:80] for tag in tags[:12]],
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/exams/generate", response_model=ExamPaper)
def generate_exam(payload: ExamBlueprint, db: Session = Depends(get_db)):
    """Assemble a paper deterministically from existing validated question-bank entries."""
    query = db.query(StudyQuestion)
    if payload.subject_id is not None:
        query = query.filter(StudyQuestion.subject_id == payload.subject_id)
    if payload.topic_ids:
        query = query.filter(StudyQuestion.topic_id.in_(payload.topic_ids))
    if payload.difficulty:
        query = query.filter(StudyQuestion.difficulty == payload.difficulty)
    candidates = query.order_by(StudyQuestion.marks.asc(), StudyQuestion.id.asc()).all()
    chosen = []
    total = 0.0
    for question in candidates:
        if len(chosen) >= payload.question_count:
            break
        if total + question.marks <= payload.total_marks:
            chosen.append(question)
            total += question.marks
    if len(chosen) != payload.question_count or abs(total - payload.total_marks) > 1e-6:
        raise HTTPException(
            status_code=422,
            detail=f"Could not assemble exactly {payload.question_count} questions for {payload.total_marks} marks. Add questions or adjust the blueprint.",
        )
    return ExamPaper(title="StudyDesk Practice Paper", total_marks=total, questions=chosen)


@router.post("/exams/pyq/analyze")
def analyze_pyq(payload: PyqAnalysisRequest, db: Session = Depends(get_db)):
    """Estimate topic frequency in indexed PYQ text; this is keyword analysis, not semantic classification."""
    document = db.get(Document, payload.document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == document.id).all()
    if not chunks:
        raise HTTPException(status_code=409, detail="Index this document before analyzing it.")
    corpus = "\n".join(chunk.text.lower() for chunk in chunks)
    results = []
    for topic in payload.topic_names:
        needle = topic.strip().lower()
        results.append({
            "topic": topic,
            "keyword_occurrences": corpus.count(needle),
            "pages_mentioned": sorted({chunk.page_number for chunk in chunks if needle in chunk.text.lower()}),
        })
    results.sort(key=lambda item: item["keyword_occurrences"], reverse=True)
    return {
        "document_id": document.id,
        "document_name": document.original_filename,
        "indexed_chunks": len(chunks),
        "analysis_method": "case-insensitive keyword occurrence; not a validated question classifier",
        "topics": results,
        "caveat": "Frequency reflects extracted text and supplied topic labels. It is not a prediction of future exam weightage.",
    }


@router.post("/planner/tasks", response_model=TaskRead)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)):
    row = StudyTask(
        title=payload.title,
        description=payload.description,
        subject_id=payload.subject_id,
        topic_id=payload.topic_id,
        due_date=payload.due_date.isoformat() if payload.due_date else None,
        estimated_minutes=payload.estimated_minutes,
        priority=payload.priority,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/planner/tasks", response_model=list[TaskRead])
def list_tasks(db: Session = Depends(get_db)):
    return db.query(StudyTask).order_by(StudyTask.due_date.asc(), StudyTask.id.asc()).all()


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
        subject_id=payload.subject_id,
        topic_id=payload.topic_id,
        duration_minutes=payload.duration_minutes,
        session_type=payload.session_type,
        notes=payload.notes,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "duration_minutes": row.duration_minutes, "session_type": row.session_type, "started_at": row.started_at}


@router.get("/analytics/mastery")
def mastery_analytics(db: Session = Depends(get_db)):
    rows = db.query(StudyQuestion, QuestionAttempt).join(
        QuestionAttempt, QuestionAttempt.question_id == StudyQuestion.id
    ).all()
    grouped: dict[int, list[QuestionAttempt]] = {}
    for question, attempt in rows:
        if question.topic_id is not None:
            grouped.setdefault(question.topic_id, []).append(attempt)
    result = []
    for topic_id, attempts in grouped.items():
        max_marks = sum(item.max_score for item in attempts)
        earned = sum(item.score for item in attempts)
        result.append({
            "topic_id": topic_id,
            "attempts": len(attempts),
            "accuracy_percent": round(100 * earned / max_marks, 1) if max_marks else 0,
            "last_attempt": max(item.created_at for item in attempts),
        })
    result.sort(key=lambda item: item["accuracy_percent"])
    return {
        "topics": result,
        "method": "marks-weighted historical accuracy; mastery is provisional until retention and coverage are measured",
    }


@router.get("/recommendations/weak-topics")
def recommend_weak_topics(db: Session = Depends(get_db)):
    mastery = mastery_analytics(db)
    return {
        "recommendations": [
            {"topic_id": item["topic_id"], "reason": f"Lowest recent marks-weighted accuracy ({item['accuracy_percent']}%)", "attempts": item["attempts"]}
            for item in mastery["topics"][:5]
        ],
        "basis": mastery["method"],
    }


@router.post("/formula-sheets/generate")
async def generate_formula_sheet(payload: FormulaSheetRequest, db: Session = Depends(get_db)):
    vector = await _embed_query(payload.topic)
    matches = _retrieve(db, vector, 8)
    context = "\n\n".join(
        f"[{doc.original_filename}, page {chunk.page_number}] {chunk.text}"
        for _score, chunk, doc in matches
    )
    if not context:
        raise HTTPException(status_code=404, detail="No indexed sources found for this topic.")
    prompt = f"Create a concise formula sheet for {payload.topic}. Include each formula, variable definitions, assumptions and common pitfalls. Use only this source context and cite source filename/page inline. If a formula is absent, say so.\n\n{context}"
    try:
        result = await _chat_client().chat(
            payload.model,
            "You are a careful academic note-maker. Do not invent formulas or assumptions.",
            prompt,
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    return {"topic": payload.topic, "content": result, "source_pages": [{"document": doc.original_filename, "page": chunk.page_number} for _score, chunk, doc in matches]}


@router.post("/viva/turn")
async def viva_turn(payload: TutorRequest, db: Session = Depends(get_db)):
    """Generate one source-grounded oral-revision prompt; client maintains the conversation."""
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
            "You are a university viva examiner. Ask exactly one clear question grounded in the supplied sources. Do not provide the answer.",
            f"Ask a viva question about: {payload.query}\n\nSources:\n{context}",
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    return {
        "question": question,
        "citations": [{"document": doc.original_filename, "page": chunk.page_number} for _score, chunk, doc in matches],
        "note": "This endpoint generates one viva turn. The client must retain the dialogue and submit spoken/transcribed answers separately.",
    }
