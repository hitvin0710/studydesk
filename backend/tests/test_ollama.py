"""Tests for the local Ollama integration."""

import asyncio

import httpx
from fastapi.testclient import TestClient

from app.api import ai as ai_api
from app.main import app
from app.schemas.ai import OllamaModel
from app.services.ollama import OllamaClient, OllamaUnavailableError

client = TestClient(app)


def test_ollama_client_parses_installed_models() -> None:
    async def run() -> None:
        def handler(request: httpx.Request) -> httpx.Response:
            assert request.url.path == "/api/tags"
            return httpx.Response(
                200,
                json={
                    "models": [
                        {
                            "name": "llama3.2:latest",
                            "size": 2_000_000,
                            "digest": "abc123",
                            "details": {
                                "family": "llama",
                                "parameter_size": "3.2B",
                                "quantization_level": "Q4_K_M",
                            },
                        }
                    ]
                },
            )

        ollama = OllamaClient(
            "http://localhost:11434",
            transport=httpx.MockTransport(handler),
        )
        models = await ollama.list_models()

        assert len(models) == 1
        assert models[0].name == "llama3.2:latest"
        assert models[0].details is not None
        assert models[0].details.parameter_size == "3.2B"

    asyncio.run(run())


def test_ollama_client_reports_connection_failure() -> None:
    async def run() -> None:
        def handler(_request: httpx.Request) -> httpx.Response:
            raise httpx.ConnectError("connection refused")

        ollama = OllamaClient(
            "http://localhost:11434",
            transport=httpx.MockTransport(handler),
        )

        try:
            await ollama.list_models()
        except OllamaUnavailableError as exc:
            assert "Check that Ollama is running" in exc.message
        else:
            raise AssertionError("Expected OllamaUnavailableError")

    asyncio.run(run())


def test_status_endpoint_returns_models_when_available(monkeypatch) -> None:
    class FakeOllamaClient:
        def __init__(self, **_kwargs) -> None:
            pass

        async def list_models(self) -> list[OllamaModel]:
            return [OllamaModel(name="llama3.2:latest", size=100)]

    monkeypatch.setattr(ai_api, "OllamaClient", FakeOllamaClient)
    response = client.get("/api/v1/ai/ollama/status")

    assert response.status_code == 200
    assert response.json()["available"] is True
    assert response.json()["model_count"] == 1
    assert response.json()["models"][0]["name"] == "llama3.2:latest"


def test_status_endpoint_gracefully_reports_ollama_offline(monkeypatch) -> None:
    class FakeOllamaClient:
        def __init__(self, **_kwargs) -> None:
            pass

        async def list_models(self) -> list[OllamaModel]:
            raise OllamaUnavailableError("Ollama is offline.")

    monkeypatch.setattr(ai_api, "OllamaClient", FakeOllamaClient)
    response = client.get("/api/v1/ai/ollama/status")

    assert response.status_code == 200
    assert response.json()["available"] is False
    assert response.json()["model_count"] == 0
    assert response.json()["error"] == "Ollama is offline."
