"""Schemas for local AI provider status and model metadata."""

from pydantic import BaseModel, ConfigDict


class OllamaModelDetails(BaseModel):
    """Selected model metadata returned by Ollama."""

    family: str | None = None
    parameter_size: str | None = None
    quantization_level: str | None = None


class OllamaModel(BaseModel):
    """A locally installed Ollama model."""

    model_config = ConfigDict(extra="ignore")

    name: str
    modified_at: str | None = None
    size: int | None = None
    digest: str | None = None
    details: OllamaModelDetails | None = None


class OllamaStatusResponse(BaseModel):
    """Connectivity status plus the locally installed models."""

    available: bool
    base_url: str
    model_count: int
    models: list[OllamaModel]
    error: str | None = None
