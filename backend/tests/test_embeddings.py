"""Tests for local embeddings, chunking, and page-aware semantic retrieval."""

import asyncio

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api import documents as documents_api
from app.db import Base, get_db
from app.main import app
from app.services.embeddings import (
    OllamaEmbeddingClient,
    cosine_similarity,
    split_page_text,
)
from app.services.ollama import OllamaUnavailableError

test_engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)


@event.listens_for(test_engine, "connect")
def enable_test_foreign_keys(dbapi_connection, _connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSessionLocal = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)
client = TestClient(app)


@pytest.fixture()
def isolated_client(tmp_path, monkeypatch):
    Base.metadata.create_all(bind=test_engine)
    monkeypatch.setattr(documents_api, "DOCUMENT_DIR", tmp_path)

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


def make_pdf(text: str) -> bytes:
    import fitz

    pdf = fitz.open()
    page = pdf.new_page()
    page.insert_text((72, 72), text)
    contents = pdf.tobytes()
    pdf.close()
    return contents


def test_split_page_text_preserves_content_and_overlaps():
    text = " ".join(f"word{index}" for index in range(500))
    chunks = split_page_text(text, chunk_size=300, overlap=50)

    assert len(chunks) > 1
    assert chunks[0][-10:] in chunks[1]
    assert "word0" in chunks[0]
    assert "word499" in chunks[-1]


def test_split_page_text_handles_empty_and_invalid_configuration():
    assert split_page_text("  \n ") == []
    with pytest.raises(ValueError):
        split_page_text("text", chunk_size=10, overlap=10)


def test_cosine_similarity_orders_similar_vectors():
    assert cosine_similarity([1.0, 0.0], [0.9, 0.1]) > cosine_similarity(
        [1.0, 0.0], [0.0, 1.0]
    )
    with pytest.raises(ValueError):
        cosine_similarity([0.0, 0.0], [1.0, 0.0])


def test_ollama_embedding_client_posts_batch_to_local_api():
    async def run():
        def handler(request: httpx.Request) -> httpx.Response:
            assert request.url.path == "/api/embed"
            assert request.read()
            return httpx.Response(200, json={"embeddings": [[0.1, 0.2], [0.3, 0.4]]})

        embedding_client = OllamaEmbeddingClient(
            "http://localhost:11434",
            transport=httpx.MockTransport(handler),
        )
        vectors = await embedding_client.embed(["first", "second"], "nomic-embed-text")
        assert vectors == [[0.1, 0.2], [0.3, 0.4]]

    asyncio.run(run())


def test_embedding_client_reports_invalid_response():
    async def run():
        embedding_client = OllamaEmbeddingClient(
            "http://localhost:11434",
            transport=httpx.MockTransport(
                lambda _request: httpx.Response(200, json={"embeddings": []})
            ),
        )
        with pytest.raises(OllamaUnavailableError):
            await embedding_client.embed(["text"], "nomic-embed-text")

    asyncio.run(run())


def test_index_and_search_returns_original_document_page(isolated_client, monkeypatch):
    class FakeEmbeddingClient:
        def __init__(self, **_kwargs):
            pass

        async def embed(self, texts, model):
            assert model
            return [[1.0, 0.0] for _ in texts]

    monkeypatch.setattr(documents_api, "OllamaEmbeddingClient", FakeEmbeddingClient)
    uploaded = isolated_client.post(
        "/api/v1/documents",
        files={"file": ("calculus.pdf", make_pdf("The derivative measures an instantaneous rate of change."), "application/pdf")},
    )
    assert uploaded.status_code == 201
    document_id = uploaded.json()["id"]

    indexed = isolated_client.post(f"/api/v1/documents/{document_id}/index")
    assert indexed.status_code == 200
    assert indexed.json()["chunks_created"] == 1

    searched = isolated_client.get("/api/v1/documents/search", params={"q": "rate of change"})
    assert searched.status_code == 200
    result = searched.json()["results"][0]
    assert result["document_name"] == "calculus.pdf"
    assert result["page_number"] == 1
    assert "derivative" in result["chunk_text"]
    assert result["score"] == 1.0


def test_index_returns_404_for_unknown_document(isolated_client):
    response = isolated_client.post("/api/v1/documents/999/index")
    assert response.status_code == 404


def test_index_reports_missing_local_embedding_model(isolated_client, monkeypatch):
    class OfflineEmbeddingClient:
        def __init__(self, **_kwargs):
            pass

        async def embed(self, _texts, _model):
            raise OllamaUnavailableError("Embedding model unavailable.")

    monkeypatch.setattr(documents_api, "OllamaEmbeddingClient", OfflineEmbeddingClient)
    uploaded = isolated_client.post(
        "/api/v1/documents",
        files={"file": ("notes.pdf", make_pdf("Some useful notes."), "application/pdf")},
    )
    response = isolated_client.post(f"/api/v1/documents/{uploaded.json()['id']}/index")
    assert response.status_code == 503
    assert "Embedding model unavailable" in response.json()["detail"]
