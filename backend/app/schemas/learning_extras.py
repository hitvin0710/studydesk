"""Schemas for notes, concept graph and spaced repetition."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class NoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    content: str = Field(default="", max_length=100000)
    subject_id: int | None = Field(default=None, gt=0)
    topic_id: int | None = Field(default=None, gt=0)
    tags: list[str] = Field(default_factory=list, max_length=30)


class NoteUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    content: str | None = Field(default=None, max_length=100000)
    tags: list[str] | None = Field(default=None, max_length=30)


class NoteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    content: str
    subject_id: int | None
    topic_id: int | None
    tags: list[str]
    created_at: datetime
    updated_at: datetime


class RevisionCreate(BaseModel):
    topic_id: int = Field(gt=0)


class RevisionReview(BaseModel):
    quality: int = Field(ge=0, le=5)


class RevisionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    topic_id: int
    due_at: datetime
    interval_days: float
    ease_factor: float
    repetitions: int
    last_reviewed_at: datetime | None
    last_quality: int | None


class ConceptCreate(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    description: str | None = None
    topic_id: int | None = Field(default=None, gt=0)


class ConceptLinkCreate(BaseModel):
    source_id: int = Field(gt=0)
    target_id: int = Field(gt=0)
    relation: str = Field(pattern="^(PREREQUISITE_OF|PART_OF|RELATED_TO|USES_FORMULA|APPLIED_IN|EXTENDS)$")


class ConceptGraphResponse(BaseModel):
    nodes: list[dict]
    edges: list[dict]
