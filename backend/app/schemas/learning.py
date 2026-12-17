"""API contracts for AI-assisted learning and planning."""

from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ORMRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class TutorRequest(BaseModel):
    query: str = Field(min_length=2, max_length=4000)
    model: str = Field(min_length=1, max_length=120)
    subject_id: int | None = Field(default=None, gt=0)
    top_k: int = Field(default=5, ge=1, le=10)


class TutorCitation(BaseModel):
    document_id: int
    document_name: str
    page_number: int
    excerpt: str


class TutorResponse(BaseModel):
    answer: str
    citations: list[TutorCitation]
    model: str
    grounded: bool


class QuestionGenerateRequest(BaseModel):
    subject_id: int | None = Field(default=None, gt=0)
    topic_id: int | None = Field(default=None, gt=0)
    topic: str = Field(min_length=2, max_length=300)
    question_type: str = Field(default="short", pattern="^(mcq|short|long|proof|numerical|true_false|fill_blank)$")
    difficulty: str = Field(default="medium", pattern="^(easy|medium|hard)$")
    count: int = Field(default=3, ge=1, le=10)
    marks: float = Field(default=2, gt=0, le=100)
    mode: str = Field(default="source_grounded", pattern="^(source_grounded|ai_expanded)$")
    model: str = Field(min_length=1, max_length=120)


class ManualQuestionCreate(BaseModel):
    subject_id: int = Field(gt=0)
    topic_id: int | None = Field(default=None, gt=0)
    prompt: str = Field(min_length=3, max_length=12000)
    answer_key: str | None = Field(default=None, max_length=12000)
    marks: float = Field(default=2, gt=0, le=100)
    question_type: str = Field(default="short", pattern="^(short|long|numerical|proof|mcq|true_false)$")


class QuestionRead(ORMRead):
    id: int
    subject_id: int | None
    topic_id: int | None
    question_type: str
    mode: str
    difficulty: str
    marks: float
    prompt: str
    options: Any | None
    answer_key: Any | None
    explanation: str | None
    rubric: Any | None
    source_refs: list
    created_at: datetime


class AttemptCreate(BaseModel):
    response: Any
    mistake_tags: list[str] = Field(default_factory=list, max_length=12)


class AttemptRead(ORMRead):
    id: int
    question_id: int
    response: Any
    score: float
    max_score: float
    feedback: str | None
    mistake_tags: list[str]
    created_at: datetime


class ExamBlueprint(BaseModel):
    subject_id: int | None = Field(default=None, gt=0)
    question_count: int = Field(ge=1, le=100)
    total_marks: float = Field(gt=0, le=1000)
    difficulty: str | None = Field(default=None, pattern="^(easy|medium|hard)$")
    topic_ids: list[int] = Field(default_factory=list, max_length=100)


class ExamPaper(BaseModel):
    title: str
    total_marks: float
    questions: list[QuestionRead]


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    description: str | None = None
    subject_id: int | None = Field(default=None, gt=0)
    topic_id: int | None = Field(default=None, gt=0)
    due_date: date | None = None
    estimated_minutes: int = Field(default=30, ge=5, le=1440)
    priority: str = Field(default="medium", pattern="^(low|medium|high|urgent)$")


class TaskUpdate(BaseModel):
    status: str = Field(pattern="^(pending|in_progress|completed|cancelled)$")


class TaskRead(ORMRead):
    id: int
    title: str
    description: str | None
    subject_id: int | None
    topic_id: int | None
    due_date: str | None
    estimated_minutes: int
    priority: str
    status: str
    created_at: datetime


class SessionCreate(BaseModel):
    subject_id: int | None = Field(default=None, gt=0)
    topic_id: int | None = Field(default=None, gt=0)
    duration_minutes: int = Field(ge=1, le=1440)
    session_type: str = Field(default="study", pattern="^(study|revision|practice|break)$")
    notes: str | None = None


class PyqAnalysisRequest(BaseModel):
    document_id: int = Field(gt=0)
    subject_id: int | None = Field(default=None, gt=0)
    topic_names: list[str] = Field(min_length=1, max_length=100)


class EvaluationRequest(BaseModel):
    question_id: int = Field(gt=0)
    answer: str = Field(min_length=1, max_length=12000)
    model: str = Field(min_length=1, max_length=120)


class NotesGenerateRequest(BaseModel):
    document_ids: list[int] = Field(min_length=1, max_length=10)
    subject_id: int | None = Field(default=None, gt=0)
    model: str = Field(min_length=1, max_length=120)
    style: str = Field(default="detailed", pattern="^(concise|detailed|exam_focused)$")
    instructions: str | None = Field(default=None, max_length=1000)


class FormulaSheetRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=300)
    model: str = Field(min_length=1, max_length=120)
    subject_id: int | None = Field(default=None, gt=0)
