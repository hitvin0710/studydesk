"""Versioned API router."""

from fastapi import APIRouter

from app.api.academics import router as academics_router
from app.api.ai import router as ai_router
from app.api.documents import router as documents_router
from app.api.knowledge import router as knowledge_router
from app.api.learning import router as learning_router
from app.api.dbms_arena import router as dbms_arena_router
from app.api.dsa_arena import router as dsa_arena_router
from app.schemas.health import HealthResponse

router = APIRouter()
router.include_router(academics_router)
router.include_router(ai_router)
router.include_router(documents_router)
router.include_router(learning_router)
router.include_router(dbms_arena_router)
router.include_router(dsa_arena_router)
router.include_router(knowledge_router)


@router.get("/health", response_model=HealthResponse, tags=["system"])
def health_check() -> HealthResponse:
    return HealthResponse(status="healthy", application="StudyDesk", version="0.1.0")
