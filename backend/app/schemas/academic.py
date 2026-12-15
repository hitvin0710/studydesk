"""Request and response schemas for academic resources."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class SemesterCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    academic_year: str = Field(min_length=4, max_length=20)
    term: str | None = Field(default=None, max_length=40)
    start_date: date | None = None
    end_date: date | None = None
    is_active: bool = False

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date")
        return self


class SemesterUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    academic_year: str | None = Field(default=None, min_length=4, max_length=20)
    term: str | None = Field(default=None, max_length=40)
    start_date: date | None = None
    end_date: date | None = None
    is_active: bool | None = None


class SemesterRead(ORMModel):
    id: int
    name: str
    academic_year: str
    term: str | None
    start_date: date | None
    end_date: date | None
    is_active: bool
    created_at: datetime


class SubjectCreate(BaseModel):
    semester_id: int = Field(gt=0)
    code: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=160)
    credits: int = Field(default=3, ge=0, le=30)
    color: str | None = Field(default=None, max_length=20)


class SubjectUpdate(BaseModel):
    code: str | None = Field(default=None, min_length=1, max_length=40)
    name: str | None = Field(default=None, min_length=1, max_length=160)
    credits: int | None = Field(default=None, ge=0, le=30)
    color: str | None = Field(default=None, max_length=20)


class SubjectRead(ORMModel):
    id: int
    semester_id: int
    code: str
    name: str
    credits: int
    color: str | None
    created_at: datetime


class UnitCreate(BaseModel):
    subject_id: int = Field(gt=0)
    title: str = Field(min_length=1, max_length=160)
    position: int = Field(default=1, ge=1)
    description: str | None = None


class UnitUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    position: int | None = Field(default=None, ge=1)
    description: str | None = None


class UnitRead(ORMModel):
    id: int
    subject_id: int
    title: str
    position: int
    description: str | None


class TopicCreate(BaseModel):
    unit_id: int = Field(gt=0)
    title: str = Field(min_length=1, max_length=180)
    position: int = Field(default=1, ge=1)
    description: str | None = None
    status: str = Field(default="not_started", pattern="^(not_started|in_progress|completed)$")


class TopicUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    position: int | None = Field(default=None, ge=1)
    description: str | None = None
    status: str | None = Field(default=None, pattern="^(not_started|in_progress|completed)$")


class TopicRead(ORMModel):
    id: int
    unit_id: int
    title: str
    position: int
    description: str | None
    status: str
