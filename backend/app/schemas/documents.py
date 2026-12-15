"""Schemas for local document library resources."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DocumentPageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    page_number: int
    text: str


class DocumentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    original_filename: str
    content_type: str
    size_bytes: int
    sha256: str
    page_count: int
    subject_id: int | None
    created_at: datetime


class DocumentDetail(DocumentRead):
    pages: list[DocumentPageRead]
