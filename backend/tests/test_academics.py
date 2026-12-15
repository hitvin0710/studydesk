"""Integration tests for the academic hierarchy API."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app
from app.models import academic  # noqa: F401

test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)


@event.listens_for(test_engine, "connect")
def enable_test_foreign_keys(dbapi_connection, _connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSessionLocal = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)


@pytest.fixture()
def client():
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


def test_create_and_read_full_academic_hierarchy(client):
    semester = client.post(
        "/api/v1/semesters",
        json={"name": "Semester 1", "academic_year": "2026-27", "term": "Monsoon"},
    )
    assert semester.status_code == 201
    semester_id = semester.json()["id"]

    subject = client.post(
        "/api/v1/subjects",
        json={"semester_id": semester_id, "code": "CS F111", "name": "Computer Science", "credits": 4},
    )
    assert subject.status_code == 201
    subject_id = subject.json()["id"]

    unit = client.post(
        "/api/v1/units",
        json={"subject_id": subject_id, "title": "Foundations", "position": 1},
    )
    assert unit.status_code == 201
    unit_id = unit.json()["id"]

    topic = client.post(
        "/api/v1/topics",
        json={"unit_id": unit_id, "title": "Propositional Logic", "position": 1},
    )
    assert topic.status_code == 201
    assert topic.json()["status"] == "not_started"

    topics = client.get("/api/v1/topics", params={"unit_id": unit_id})
    assert topics.status_code == 200
    assert [item["title"] for item in topics.json()] == ["Propositional Logic"]


def test_topic_progress_can_be_updated(client):
    semester = client.post("/api/v1/semesters", json={"name": "S1", "academic_year": "2026-27"}).json()
    subject = client.post(
        "/api/v1/subjects",
        json={"semester_id": semester["id"], "code": "M1", "name": "Mathematics"},
    ).json()
    unit = client.post(
        "/api/v1/units",
        json={"subject_id": subject["id"], "title": "Unit 1", "position": 1},
    ).json()
    topic = client.post(
        "/api/v1/topics",
        json={"unit_id": unit["id"], "title": "Matrices", "position": 1},
    ).json()

    response = client.patch(f"/api/v1/topics/{topic['id']}", json={"status": "completed"})
    assert response.status_code == 200
    assert response.json()["status"] == "completed"


def test_rejects_missing_parent_and_invalid_topic_status(client):
    response = client.post(
        "/api/v1/subjects",
        json={"semester_id": 9999, "code": "X", "name": "Orphan subject"},
    )
    assert response.status_code == 404

    semester = client.post("/api/v1/semesters", json={"name": "S1", "academic_year": "2026-27"}).json()
    subject = client.post(
        "/api/v1/subjects",
        json={"semester_id": semester["id"], "code": "X", "name": "Subject"},
    ).json()
    unit = client.post(
        "/api/v1/units",
        json={"subject_id": subject["id"], "title": "Unit", "position": 1},
    ).json()
    invalid = client.post(
        "/api/v1/topics",
        json={"unit_id": unit["id"], "title": "Topic", "status": "finished"},
    )
    assert invalid.status_code == 422


def test_duplicate_subject_code_returns_conflict(client):
    semester = client.post("/api/v1/semesters", json={"name": "S1", "academic_year": "2026-27"}).json()
    payload = {"semester_id": semester["id"], "code": "CS101", "name": "Computer Science"}
    assert client.post("/api/v1/subjects", json=payload).status_code == 201
    assert client.post("/api/v1/subjects", json=payload).status_code == 409


def test_deleting_semester_cascades_to_children(client):
    semester = client.post("/api/v1/semesters", json={"name": "S1", "academic_year": "2026-27"}).json()
    subject = client.post(
        "/api/v1/subjects",
        json={"semester_id": semester["id"], "code": "CS101", "name": "Computer Science"},
    ).json()

    deleted = client.delete(f"/api/v1/semesters/{semester['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/api/v1/subjects/{subject['id']}").status_code == 404
