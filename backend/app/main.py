"""FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import router
from app.core.config import settings
from app.db import create_db_and_tables


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize the local database before serving requests."""
    create_db_and_tables()
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Local-first academic workspace API.",
    lifespan=lifespan,
)

# Vite is bound to 127.0.0.1, but users may open it through either
# localhost or 127.0.0.1. Browsers treat those as different origins.
allowed_origins = list(
    dict.fromkeys(
        [
            settings.frontend_origin,
            "http://127.0.0.1:5173",
            "http://localhost:5173",
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix=settings.api_v1_prefix)


@app.get("/", tags=["system"])
def root() -> dict[str, str]:
    return {"message": "Welcome to StudyDesk", "docs": "/docs"}
