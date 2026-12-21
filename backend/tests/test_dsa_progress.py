"""Tests for persistent DSA practice progress."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app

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


def test_dsa_progress_is_created_and_listed(api_client):
    payload = {
        "problem_id": "arrays:lc-two-sum",
        "topic_id": "arrays",
        "title": "Two Sum",
        "platform": "LeetCode",
        "difficulty": "Easy",
        "completed": True,
    }
    saved = api_client.put("/api/v1/dsa-arena/progress", json=payload)
    assert saved.status_code == 200
    assert saved.json()["completed"] is True

    listed = api_client.get("/api/v1/dsa-arena/progress")
    assert listed.status_code == 200
    assert listed.json() == [saved.json()]


def test_dsa_progress_updates_existing_problem_without_duplicate(api_client):
    payload = {
        "problem_id": "arrays:lc-two-sum",
        "topic_id": "arrays",
        "title": "Two Sum",
        "platform": "LeetCode",
        "difficulty": "Easy",
        "completed": True,
    }
    assert api_client.put("/api/v1/dsa-arena/progress", json=payload).status_code == 200
    payload["completed"] = False
    updated = api_client.put("/api/v1/dsa-arena/progress", json=payload)
    assert updated.status_code == 200
    assert updated.json()["completed"] is False
    assert len(api_client.get("/api/v1/dsa-arena/progress").json()) == 1


def test_dsa_progress_rejects_unknown_platform_and_difficulty(api_client):
    payload = {
        "problem_id": "arrays:lc-two-sum",
        "topic_id": "arrays",
        "title": "Two Sum",
        "platform": "Unknown",
        "difficulty": "Impossible",
        "completed": True,
    }
    assert api_client.put("/api/v1/dsa-arena/progress", json=payload).status_code == 422

def test_hidden_judge_rejects_unsupported_problem(api_client):
    response = api_client.post(
        "/api/v1/dsa-arena/submit",
        json={"problem_id": "arrays:lc-binary-search", "code": "int main(void) { return 0; }"},
    )
    assert response.status_code == 422
    assert "not available" in response.json()["detail"].lower()


def test_hidden_judge_requires_code(api_client):
    response = api_client.post("/api/v1/dsa-arena/submit", json={"problem_id": "hashing:lc-two-sum"})
    assert response.status_code == 422


def test_judge_coverage_only_lists_configured_contracts(api_client):
    response = api_client.get("/api/v1/dsa-arena/coverage")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "partial"
    assert payload["supported_count"] == 102
    assert "asymptotic:lc-binary-search" in payload["supported_problem_ids"]
    assert "hashing:lc-two-sum" in payload["supported_problem_ids"]
    assert "asymptotic:cf-4-A" in payload["supported_problem_ids"]
    assert "linear:cf-266-B" in payload["supported_problem_ids"]
    assert "sorting:cf-160-A" in payload["supported_problem_ids"]
    assert "sorting:cf-230-A" in payload["supported_problem_ids"]
    assert "sorting:cf-405-A" in payload["supported_problem_ids"]
    assert "sorting:cf-337-A" in payload["supported_problem_ids"]
    assert "hashing:cf-236-A" in payload["supported_problem_ids"]
    assert "hashing:cf-141-A" in payload["supported_problem_ids"]
    assert "asymptotic:cf-977-A" in payload["supported_problem_ids"]
    assert "linear:cf-427-A" in payload["supported_problem_ids"]
    assert "linear:cf-381-A" in payload["supported_problem_ids"]
    assert "linear:cf-139-A" in payload["supported_problem_ids"]
    assert "asymptotic:cf-1352-A" in payload["supported_problem_ids"]
    assert "sorting:cf-149-A" in payload["supported_problem_ids"]
    assert "sorting:cf-258-A" in payload["supported_problem_ids"]
    assert "hashing:cf-706-B" in payload["supported_problem_ids"]
    for problem_id in [
        "selection:cf-600-B", "selection:cf-1352-C", "selection:cf-702-A",
        "linear:cf-474-B", "linear:cf-279-B", "linear:cf-363-B",
        "hashing:cf-4-C", "hashing:cf-459-B", "linear:cf-230-B",
        "greedy-dp:cf-189-A", "greedy-dp:cf-455-A",
    ]:
        assert problem_id in payload["supported_problem_ids"]
    for problem_id in [
        "sorting:cf-492-B", "selection:cf-762-A", "linear:cf-580-A",
        "hashing:cf-352-A", "hashing:cf-365-A", "hashing:cf-221-B",
        "greedy-dp:cf-698-A", "graphs:cf-217-A", "graphs:cf-115-A",
        "trees:cf-433-B",
    ]:
        assert problem_id in payload["supported_problem_ids"]
    assert len(payload["supported_problem_ids"]) == payload["supported_count"]
    for topic_id in ["asymptotic", "sorting", "selection", "linear"]:
        assert sum(problem_id.startswith(topic_id + ":") for problem_id in payload["supported_problem_ids"]) == 20


def test_binary_search_problem_is_in_judge_coverage(api_client):
    response = api_client.get("/api/v1/dsa-arena/coverage")
    assert response.status_code == 200
    assert "asymptotic:lc-binary-search" in response.json()["supported_problem_ids"]


def test_submission_history_starts_empty(api_client):
    response = api_client.get("/api/v1/dsa-arena/submissions")
    assert response.status_code == 200
    assert response.json() == []

def test_watermelon_hidden_judge_covers_even_non_multiples_of_four():
    from app.api.dsa_arena import _HIDDEN_JUDGES

    tests = _HIDDEN_JUDGES["asymptotic:cf-4-A"]
    assert ("6\\n", "YES") in tests
    assert ("10\\n", "YES") in tests
    assert ("2\\n", "NO") in tests
    assert ("3\\n", "NO") in tests

def test_first_four_topics_have_additional_edge_cases_for_every_supported_problem():
    from app.api.dsa_arena import _ADDITIONAL_EDGE_CASES, _HIDDEN_JUDGES

    assert len(_ADDITIONAL_EDGE_CASES) == 80
    for topic_id in ["asymptotic", "sorting", "selection", "linear"]:
        topic_ids = [
            problem_id for problem_id in _HIDDEN_JUDGES
            if problem_id.startswith(topic_id + ":")
        ]
        assert len(topic_ids) == 20
        for problem_id in topic_ids:
            assert _ADDITIONAL_EDGE_CASES[problem_id]
            assert len(_HIDDEN_JUDGES[problem_id]) >= 2
