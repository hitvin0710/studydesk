"""Tests for the local-only Ollama chat adapter."""

import asyncio

import httpx
import pytest

from app.services.local_ai import OllamaChatClient
from app.services.ollama import OllamaUnavailableError


def test_chat_client_sends_non_streaming_messages_to_local_ollama():
    async def run():
        def handler(request: httpx.Request) -> httpx.Response:
            assert request.url.path == "/api/chat"
            payload = request.read().decode()
            assert '"stream":false' in payload
            return httpx.Response(200, json={"message": {"content": "  A local answer.  "}})

        client = OllamaChatClient(
            "http://127.0.0.1:11434",
            transport=httpx.MockTransport(handler),
        )
        assert await client.chat("local-model", "system", "question") == "A local answer."

    asyncio.run(run())


def test_chat_client_rejects_empty_model_response():
    async def run():
        client = OllamaChatClient(
            "http://127.0.0.1:11434",
            transport=httpx.MockTransport(
                lambda _request: httpx.Response(200, json={"message": {"content": " "}})
            ),
        )
        with pytest.raises(OllamaUnavailableError):
            await client.chat("local-model", "system", "question")

    asyncio.run(run())
