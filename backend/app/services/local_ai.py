"""Local-only chat completion service backed by Ollama."""

import httpx

from app.services.ollama import OllamaUnavailableError
from app.services.ollama_process import ollama_process_manager


class OllamaChatClient:
    def __init__(
        self,
        base_url: str,
        timeout: float = 120.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.transport = transport

    async def chat(self, model: str, system: str, prompt: str, options: dict | None = None) -> str:
        try:
            if self.transport is None:
                await ollama_process_manager.ensure_running()
            async with httpx.AsyncClient(
                base_url=self.base_url,
                timeout=self.timeout,
                transport=self.transport,
            ) as client:
                response = await client.post(
                    "/api/chat",
                    json={
                        "model": model,
                        "stream": False,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": prompt},
                        ],
                        **({"options": options} if options else {}),
                    },
                )
                response.raise_for_status()
                payload = response.json()
            content = payload.get("message", {}).get("content")
            if not isinstance(content, str) or not content.strip():
                raise ValueError("Ollama returned an empty response.")
            return content.strip()
        except (httpx.HTTPError, ValueError, TypeError, AttributeError, RuntimeError) as exc:
            raise OllamaUnavailableError(
                "The local AI model did not return a usable response. "
                "Check that Ollama is running and the selected model is installed."
            ) from exc


    async def stream_chat(self, model: str, system: str, prompt: str, options: dict | None = None):
        """Yield response text as Ollama generates it."""
        try:
            await ollama_process_manager.ensure_running()
            async with httpx.AsyncClient(
                base_url=self.base_url,
                timeout=self.timeout,
                transport=self.transport,
            ) as client:
                async with client.stream(
                    "POST",
                    "/api/chat",
                    json={
                        "model": model,
                        "stream": True,
                        "think": False,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": prompt},
                        ],
                        **({"options": options} if options else {}),
                    },
                ) as response:
                    response.raise_for_status()
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        try:
                            payload = httpx.Response(200, text=line).json()
                        except ValueError:
                            continue
                        if payload.get("error"):
                            raise ValueError(str(payload["error"]))
                        content = payload.get("message", {}).get("content", "")
                        if isinstance(content, str) and content:
                            yield content
                        if payload.get("done"):
                            break
        except (httpx.HTTPError, ValueError, TypeError, AttributeError, RuntimeError) as exc:
            raise OllamaUnavailableError(
                "The local AI stream failed. Check that Ollama is running and the selected model is installed."
            ) from exc
