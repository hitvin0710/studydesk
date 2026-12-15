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
