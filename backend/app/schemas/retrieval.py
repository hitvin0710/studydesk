"""Schemas for document indexing and semantic retrieval."""

from pydantic import BaseModel, Field


class DocumentIndexResponse(BaseModel):
    document_id: int
    chunks_created: int
    embedding_model: str


class SearchResult(BaseModel):
    document_id: int
    document_name: str
    page_number: int
    chunk_text: str
    score: float


class DocumentSearchResponse(BaseModel):
    query: str
    embedding_model: str
    results: list[SearchResult]


class DocumentSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=2000)
