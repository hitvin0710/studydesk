"""Tests for question grading, deterministic exam assembly and planning APIs."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app
from app.models.learning import StudyQuestion

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)


@event.listens_for(engine, "connect")
def enable_foreign_keys(connection, _record):
    cursor = connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


SessionTesting = sessionmaker(bind=engine, autoflush=False, autocommit=False)


@pytest.fixture()
def api_client():
    Base.metadata.create_all(bind=engine)

    def override_db():
        db = SessionTesting()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


def add_question(question_type="mcq", marks=2, answer_key="B", topic_id=None):
    db = SessionTesting()
    row = StudyQuestion(
        question_type=question_type,
        mode="ai_expanded",
        difficulty="easy",
        marks=marks,
        prompt="Which option is correct?",
        options=[{"label": "A", "text": "Wrong"}, {"label": "B", "text": "Right"}],
        answer_key=answer_key,
        explanation="B is supported by the definition.",
        rubric=[{"criterion": "correctness", "marks": marks}],
        source_refs=[],
        topic_id=topic_id,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    question_id = row.id
    db.close()
    return question_id


def test_mcq_attempt_is_graded_deterministically(api_client):
    question_id = add_question()
    response = api_client.post(
        f"/api/v1/questions/{question_id}/attempts",
        json={"response": "B", "mistake_tags": []},
    )
    assert response.status_code == 200
    assert response.json()["score"] == 2
    assert response.json()["max_score"] == 2


def test_mcq_wrong_answer_records_zero_and_mistake(api_client):
    question_id = add_question()
    response = api_client.post(
        f"/api/v1/questions/{question_id}/attempts",
        json={"response": "A", "mistake_tags": ["definition confusion"]},
    )
    assert response.status_code == 200
    assert response.json()["score"] == 0
    assert response.json()["mistake_tags"] == ["definition confusion"]


def test_written_question_cannot_use_mcq_grader(api_client):
    question_id = add_question(question_type="short", answer_key="A written answer")
    response = api_client.post(
        f"/api/v1/questions/{question_id}/attempts",
        json={"response": "my answer"},
    )
    assert response.status_code == 400


def test_exam_blueprint_requires_exact_marks_and_count(api_client):
    add_question(marks=2)
    add_question(marks=3)
    response = api_client.post(
        "/api/v1/exams/generate",
        json={"question_count": 2, "total_marks": 5},
    )
    assert response.status_code == 200
    assert response.json()["total_marks"] == 5
    assert len(response.json()["questions"]) == 2


def test_exam_blueprint_rejects_unsatisfied_constraints(api_client):
    add_question(marks=2)
    response = api_client.post(
        "/api/v1/exams/generate",
        json={"question_count": 2, "total_marks": 4},
    )
    assert response.status_code == 422


def test_planner_task_lifecycle(api_client):
    created = api_client.post(
        "/api/v1/planner/tasks",
        json={"title": "Revise propositional logic", "estimated_minutes": 45, "priority": "high"},
    )
    assert created.status_code == 200
    task_id = created.json()["id"]
    updated = api_client.patch(
        f"/api/v1/planner/tasks/{task_id}",
        json={"status": "completed"},
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "completed"
    assert api_client.get("/api/v1/planner/tasks").json()[0]["title"] == "Revise propositional logic"


def test_missing_question_returns_404(api_client):
    response = api_client.post(
        "/api/v1/questions/999/attempts",
        json={"response": "A"},
    )
    assert response.status_code == 404


def test_exam_builder_finds_non_greedy_exact_combination(api_client):
    add_question(marks=1)
    add_question(marks=2)
    add_question(marks=4)
    response = api_client.post(
        "/api/v1/exams/generate",
        json={"question_count": 2, "total_marks": 5},
    )
    assert response.status_code == 200
    assert response.json()["total_marks"] == 5
    assert len(response.json()["questions"]) == 2


def test_ai_expanded_question_generation_saves_question(api_client, monkeypatch):
    from app.api import learning as learning_api

    class FakeChat:
        async def chat(self, _model, _system, _prompt):
            return (
                '[{"prompt":"What is a proposition?","options":null,'
                '"answer_key":"A declarative statement","explanation":"It has a truth value.",'
                '"rubric":[{"criterion":"definition","marks":2}]}]'
            )

    monkeypatch.setattr(learning_api, "_chat_client", lambda: FakeChat())
    response = api_client.post(
        "/api/v1/ai/questions/generate",
        json={
            "topic": "Propositional logic",
            "question_type": "short",
            "difficulty": "easy",
            "count": 1,
            "marks": 2,
            "mode": "ai_expanded",
            "model": "local-test-model",
        },
    )
    assert response.status_code == 200
    assert response.json()[0]["mode"] == "ai_expanded"
    assert response.json()[0]["source_refs"] == []
    assert api_client.get("/api/v1/questions").json()[0]["prompt"] == "What is a proposition?"


def test_typed_answer_evaluation_is_bounded(api_client, monkeypatch):
    from app.api import learning as learning_api

    question_id = add_question(question_type="short", marks=4, answer_key="A clear definition")

    class FakeChat:
        async def chat(self, _model, _system, _prompt):
            return (
                '{"score":3,"feedback":"Mostly correct; clarify the truth-value requirement.",'
                '"mistake_tags":["incomplete definition"]}'
            )

    monkeypatch.setattr(learning_api, "_chat_client", lambda: FakeChat())
    response = api_client.post(
        "/api/v1/evaluation/typed",
        json={"question_id": question_id, "answer": "A declarative statement", "model": "local-test-model"},
    )
    assert response.status_code == 200
    assert response.json()["score"] == 3
    assert response.json()["max_score"] == 4
    assert response.json()["mistake_tags"] == ["incomplete definition"]


def test_tutor_returns_page_citations_from_retrieved_chunks(api_client, monkeypatch):
    from app.api import learning as learning_api
    from app.models.documents import Document, DocumentChunk
    from app.services.embeddings import serialize_embedding

    db = SessionTesting()
    document = Document(
        original_filename="logic.pdf",
        stored_filename="logic-test.pdf",
        content_type="application/pdf",
        size_bytes=10,
        sha256="a" * 64,
        page_count=1,
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    db.add(DocumentChunk(
        document_id=document.id,
        page_number=7,
        chunk_index=1,
        text="A proposition is a declarative statement with a truth value.",
        embedding=serialize_embedding([1.0, 0.0]),
        embedding_model="nomic-embed-text",
    ))
    db.commit()
    db.close()

    class FakeEmbedding:
        def __init__(self, *_args, **_kwargs):
            pass

        async def embed(self, _texts, _model):
            return [[1.0, 0.0]]

    class FakeChat:
        async def chat(self, _model, _system, _prompt):
            return "A proposition is a declarative statement with a truth value. [Source 1]"

    monkeypatch.setattr(learning_api, "OllamaEmbeddingClient", FakeEmbedding)
    monkeypatch.setattr(learning_api, "_chat_client", lambda: FakeChat())
    response = api_client.post(
        "/api/v1/ai/tutor/chat",
        json={"query": "What is a proposition?", "model": "local-test-model"},
    )
    assert response.status_code == 200
    assert response.json()["citations"][0]["document_name"] == "logic.pdf"
    assert response.json()["citations"][0]["page_number"] == 7


def test_mistake_analytics_aggregates_tags_and_question_recommendations(api_client):
    question_id = add_question()
    attempt = api_client.post(
        f"/api/v1/questions/{question_id}/attempts",
        json={"response": "A", "mistake_tags": ["definition confusion"]},
    )
    assert attempt.status_code == 200
    mistakes = api_client.get("/api/v1/analytics/mistakes")
    assert mistakes.status_code == 200
    assert mistakes.json()["mistakes"][0]["tag"] == "definition confusion"
    assert mistakes.json()["mistakes"][0]["occurrences"] == 1
    assert api_client.get("/api/v1/recommendations/questions").json() == []


def test_ai_notes_generation_uses_selected_document_pages(api_client, monkeypatch):
    from app.api import learning as learning_api
    from app.models.documents import Document, DocumentPage

    db = SessionTesting()
    document = Document(
        original_filename="lecture-slides.pdf",
        stored_filename="lecture-slides-test.pdf",
        content_type="application/pdf",
        size_bytes=20,
        sha256="b" * 64,
        page_count=2,
        pages=[
            DocumentPage(page_number=1, text="A proposition is a declarative sentence."),
            DocumentPage(page_number=2, text="A proposition has a truth value."),
        ],
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    document_id = document.id
    db.close()

    class FakeChat:
        async def chat(self, _model, _system, prompt):
            assert "lecture-slides.pdf, page/slide 1" in prompt
            assert "lecture-slides.pdf, page/slide 2" in prompt
            return "# Propositional Logic\\n\\n- A proposition is declarative."

    monkeypatch.setattr(learning_api, "_chat_client", lambda: FakeChat())
    response = api_client.post(
        "/api/v1/ai/notes/generate",
        json={
            "document_ids": [document_id],
            "model": "local-test-model",
            "style": "detailed",
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert "Propositional Logic" in payload["content"]
    assert [item["page_number"] for item in payload["source_pages"]] == [1, 2]
    assert payload["style"] == "detailed"
