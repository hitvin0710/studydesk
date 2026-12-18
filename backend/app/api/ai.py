"""Local AI provider endpoints."""

from fastapi import APIRouter, HTTPException, status

from app.core.config import settings
from app.schemas.ai import OllamaModel, OllamaStatusResponse
from app.services.ollama import OllamaClient, OllamaUnavailableError
from app.services.ollama_process import ollama_process_manager

router = APIRouter(prefix="/ai", tags=["local AI"])


@router.get("/ollama/status", response_model=OllamaStatusResponse)
async def ollama_status() -> OllamaStatusResponse:
    """Check local Ollama connectivity and list installed models."""
    client = OllamaClient(
        base_url=settings.ollama_base_url,
        timeout=settings.ollama_timeout_seconds,
    )
    try:
        models = await client.list_models()
        return OllamaStatusResponse(
            available=True,
            base_url=settings.ollama_base_url,
            model_count=len(models),
            models=models,
        )
    except OllamaUnavailableError as exc:
        return OllamaStatusResponse(
            available=False,
            base_url=settings.ollama_base_url,
            model_count=0,
            models=[],
            error=exc.message,
        )


@router.get("/ollama/models", response_model=list[OllamaModel])
async def ollama_models() -> list[OllamaModel]:
    """List locally installed models, returning 503 if Ollama is unavailable."""
    client = OllamaClient(
        base_url=settings.ollama_base_url,
        timeout=settings.ollama_timeout_seconds,
    )
    try:
        return await client.list_models()
    except OllamaUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=exc.message,
        ) from exc



@router.post("/ollama/session/close")
async def close_studydesk_session() -> dict[str, bool | str]:
    """Quit Ollama only when this StudyDesk backend launched it."""
    stopped = await ollama_process_manager.stop_if_owned()
    return {"stopped": stopped, "message": "Ollama stopped only if StudyDesk started it."}
