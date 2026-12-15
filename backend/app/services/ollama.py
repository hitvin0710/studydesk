"""Small HTTP client for the user's local Ollama instance."""

import httpx

from app.schemas.ai import OllamaModel


class OllamaUnavailableError(Exception):
    """Raised when the local Ollama API cannot be reached or understood."""

    def __init__(self, message: str) -> None:
        self.message = message
        super().__init__(message)


class OllamaClient:
    """Talk to Ollama without coupling the rest of StudyDesk to its API."""

    def __init__(
        self,
        base_url: str,
        timeout: float = 5.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.transport = transport

    async def list_models(self) -> list[OllamaModel]:
        """Fetch installed models from Ollama's /api/tags endpoint."""
        try:
            async with httpx.AsyncClient(
                base_url=self.base_url,
                timeout=self.timeout,
                transport=self.transport,
            ) as client:
                response = await client.get("/api/tags")
                response.raise_for_status()
                payload = response.json()
            rows = payload.get("models", [])
            if not isinstance(rows, list):
                raise ValueError("Ollama returned an invalid models list.")
            return [OllamaModel.model_validate(row) for row in rows]
        except (httpx.HTTPError, ValueError, TypeError, AttributeError) as exc:
            raise OllamaUnavailableError(
                "Could not reach Ollama. Check that Ollama is running "
                "and its local API is available."
            ) from exc
