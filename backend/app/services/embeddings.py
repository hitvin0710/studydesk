"""Local embedding and retrieval helpers for document passages."""

import json
import math

import httpx

from app.services.ollama import OllamaUnavailableError


class OllamaEmbeddingClient:
    """Create embeddings using the local Ollama HTTP API."""

    def __init__(
        self,
        base_url: str,
        timeout: float = 30.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.transport = transport

    async def embed(self, texts: list[str], model: str) -> list[list[float]]:
        """Embed a batch of texts with Ollama's /api/embed endpoint."""
        if not texts:
            return []
        try:
            async with httpx.AsyncClient(
                base_url=self.base_url,
                timeout=self.timeout,
                transport=self.transport,
            ) as client:
                response = await client.post(
                    "/api/embed",
                    json={"model": model, "input": texts},
                )
                response.raise_for_status()
                payload = response.json()
            embeddings = payload.get("embeddings")
            if not isinstance(embeddings, list) or len(embeddings) != len(texts):
                raise ValueError("Ollama returned an invalid embeddings list.")
            vectors: list[list[float]] = []
            for embedding in embeddings:
                if not isinstance(embedding, list) or not embedding:
                    raise ValueError("Ollama returned an empty embedding.")
                vector = [float(value) for value in embedding]
                if not all(math.isfinite(value) for value in vector):
                    raise ValueError("Ollama returned a non-finite embedding value.")
                vectors.append(vector)
            return vectors
        except (httpx.HTTPError, ValueError, TypeError, AttributeError) as exc:
            raise OllamaUnavailableError(
                "Could not create embeddings with the configured local model. "
                "Check that Ollama is running and the embedding model is installed."
            ) from exc


def split_page_text(text: str, chunk_size: int = 1200, overlap: int = 200) -> list[str]:
    """Split page text into overlapping chunks while preserving readable boundaries."""
    cleaned = " ".join(text.split())
    if not cleaned:
        return []
    if chunk_size <= 0 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("Require chunk_size > overlap >= 0.")
    chunks: list[str] = []
    start = 0
    while start < len(cleaned):
        end = min(start + chunk_size, len(cleaned))
        if end < len(cleaned):
            boundary = cleaned.rfind(" ", start + chunk_size // 2, end)
            if boundary > start:
                end = boundary
        chunk = cleaned[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= len(cleaned):
            break
        start = max(end - overlap, start + 1)
    return chunks


def cosine_similarity(left: list[float], right: list[float]) -> float:
    """Return cosine similarity, rejecting incompatible or zero vectors."""
    if len(left) != len(right) or not left:
        raise ValueError("Embedding vectors must have the same non-zero dimension.")
    dot = sum(a * b for a, b in zip(left, right, strict=True))
    left_norm = math.sqrt(sum(value * value for value in left))
    right_norm = math.sqrt(sum(value * value for value in right))
    if left_norm == 0 or right_norm == 0:
        raise ValueError("Embedding vectors must not be zero vectors.")
    return dot / (left_norm * right_norm)


def serialize_embedding(embedding: list[float]) -> str:
    """Serialize a vector for storage in the local SQLite database."""
    return json.dumps(embedding, separators=(",", ":"))


def deserialize_embedding(value: str) -> list[float]:
    """Read a stored vector from SQLite."""
    parsed = json.loads(value)
    if not isinstance(parsed, list):
        raise ValueError("Stored embedding is not a vector.")
    return [float(item) for item in parsed]
