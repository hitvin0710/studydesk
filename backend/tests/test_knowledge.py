"""Tests for notes, concept links and spaced repetition."""

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app
from app.models.academic import Semester, Subject, Unit, Topic

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)


@event.listens_for(engine, "connect")
def enable_foreign_keys(connection, _record):
    cursor = connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def seed_topic():
    db = TestingSession()
    semester = Semester(name="Sem 1", academic_year="2026-27")
    subject = Subject(semester=semester, code="CS1", name="Logic", credits=3)
    unit = Unit(subject=subject, title="Logic basics", position=1)
    topic = Topic(unit=unit, title="Propositions", position=1)
    db.add(semester)
    db.commit()
    db.refresh(topic)
    topic_id = topic.id
    db.close()
    return topic_id


def test_knowledge_and_revision_workflows():
    Base.metadata.create_all(bind=engine)
    topic_id = seed_topic()

    def override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as client:
        note = client.post(
            "/api/v1/notes",
            json={"title": "Proposition rules", "content": "A proposition is a declarative statement."},
        )
        assert note.status_code == 200
        note_id = note.json()["id"]
        updated = client.patch(f"/api/v1/notes/{note_id}", json={"content": "Updated note body"})
        assert updated.status_code == 200
        assert updated.json()["content"] == "Updated note body"

        created_revision = client.post("/api/v1/revision/items", json={"topic_id": topic_id})
        assert created_revision.status_code == 200
        revision_id = created_revision.json()["id"]
        reviewed = client.post(
            f"/api/v1/revision/items/{revision_id}/review",
            json={"quality": 5},
        )
        assert reviewed.status_code == 200
        assert reviewed.json()["repetitions"] == 1
        assert reviewed.json()["interval_days"] == 1

        first = client.post("/api/v1/concepts", json={"title": "Proposition", "topic_id": topic_id})
        second = client.post("/api/v1/concepts", json={"title": "Truth table", "topic_id": topic_id})
        assert first.status_code == 200
        assert second.status_code == 200
        link = client.post(
            "/api/v1/concept-links",
            json={"source_id": first.json()["id"], "target_id": second.json()["id"], "relation": "PART_OF"},
        )
        assert link.status_code == 200
        graph = client.get("/api/v1/analytics/knowledge-graph")
        assert len(graph.json()["nodes"]) == 2
        assert len(graph.json()["edges"]) == 1

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
