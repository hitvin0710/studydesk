"""CRUD endpoints for semesters, subjects, units, and topics."""

from typing import TypeVar

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.academic import Semester, Subject, Topic, Unit
from app.schemas.academic import (
    SemesterCreate, SemesterRead, SemesterUpdate,
    SubjectCreate, SubjectRead, SubjectUpdate,
    TopicCreate, TopicRead, TopicUpdate,
    UnitCreate, UnitRead, UnitUpdate,
)

router = APIRouter(tags=["academics"])
Model = TypeVar("Model")


def _save(db: Session, item: Model) -> Model:
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
        return item
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="A resource with conflicting values already exists.") from exc


def _get_or_404(db: Session, model, item_id: int, label: str):
    item = db.get(model, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail=f"{label} not found.")
    return item


def _update(db: Session, item, changes: dict):
    for key, value in changes.items():
        setattr(item, key, value)
    return _save(db, item)


@router.post("/semesters", response_model=SemesterRead, status_code=status.HTTP_201_CREATED)
def create_semester(payload: SemesterCreate, db: Session = Depends(get_db)):
    return _save(db, Semester(**payload.model_dump()))


@router.get("/semesters", response_model=list[SemesterRead])
def list_semesters(db: Session = Depends(get_db)):
    return db.query(Semester).order_by(Semester.created_at.desc()).all()


@router.get("/semesters/{semester_id}", response_model=SemesterRead)
def get_semester(semester_id: int, db: Session = Depends(get_db)):
    return _get_or_404(db, Semester, semester_id, "Semester")


@router.patch("/semesters/{semester_id}", response_model=SemesterRead)
def update_semester(semester_id: int, payload: SemesterUpdate, db: Session = Depends(get_db)):
    item = _get_or_404(db, Semester, semester_id, "Semester")
    return _update(db, item, payload.model_dump(exclude_unset=True))


@router.delete("/semesters/{semester_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_semester(semester_id: int, db: Session = Depends(get_db)):
    item = _get_or_404(db, Semester, semester_id, "Semester")
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/subjects", response_model=SubjectRead, status_code=status.HTTP_201_CREATED)
def create_subject(payload: SubjectCreate, db: Session = Depends(get_db)):
    _get_or_404(db, Semester, payload.semester_id, "Semester")
    return _save(db, Subject(**payload.model_dump()))


@router.get("/subjects", response_model=list[SubjectRead])
def list_subjects(semester_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Subject)
    if semester_id is not None:
        query = query.filter(Subject.semester_id == semester_id)
    return query.order_by(Subject.name).all()


@router.get("/subjects/{subject_id}", response_model=SubjectRead)
def get_subject(subject_id: int, db: Session = Depends(get_db)):
    return _get_or_404(db, Subject, subject_id, "Subject")


@router.patch("/subjects/{subject_id}", response_model=SubjectRead)
def update_subject(subject_id: int, payload: SubjectUpdate, db: Session = Depends(get_db)):
    item = _get_or_404(db, Subject, subject_id, "Subject")
    return _update(db, item, payload.model_dump(exclude_unset=True))


@router.delete("/subjects/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(subject_id: int, db: Session = Depends(get_db)):
    item = _get_or_404(db, Subject, subject_id, "Subject")
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/units", response_model=UnitRead, status_code=status.HTTP_201_CREATED)
def create_unit(payload: UnitCreate, db: Session = Depends(get_db)):
    _get_or_404(db, Subject, payload.subject_id, "Subject")
    return _save(db, Unit(**payload.model_dump()))


@router.get("/units", response_model=list[UnitRead])
def list_units(subject_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Unit)
    if subject_id is not None:
        query = query.filter(Unit.subject_id == subject_id)
    return query.order_by(Unit.subject_id, Unit.position).all()


@router.get("/units/{unit_id}", response_model=UnitRead)
def get_unit(unit_id: int, db: Session = Depends(get_db)):
    return _get_or_404(db, Unit, unit_id, "Unit")


@router.patch("/units/{unit_id}", response_model=UnitRead)
def update_unit(unit_id: int, payload: UnitUpdate, db: Session = Depends(get_db)):
    item = _get_or_404(db, Unit, unit_id, "Unit")
    return _update(db, item, payload.model_dump(exclude_unset=True))


@router.delete("/units/{unit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_unit(unit_id: int, db: Session = Depends(get_db)):
    item = _get_or_404(db, Unit, unit_id, "Unit")
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/topics", response_model=TopicRead, status_code=status.HTTP_201_CREATED)
def create_topic(payload: TopicCreate, db: Session = Depends(get_db)):
    _get_or_404(db, Unit, payload.unit_id, "Unit")
    return _save(db, Topic(**payload.model_dump()))


@router.get("/topics", response_model=list[TopicRead])
def list_topics(unit_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Topic)
    if unit_id is not None:
        query = query.filter(Topic.unit_id == unit_id)
    return query.order_by(Topic.unit_id, Topic.position).all()


@router.get("/topics/{topic_id}", response_model=TopicRead)
def get_topic(topic_id: int, db: Session = Depends(get_db)):
    return _get_or_404(db, Topic, topic_id, "Topic")


@router.patch("/topics/{topic_id}", response_model=TopicRead)
def update_topic(topic_id: int, payload: TopicUpdate, db: Session = Depends(get_db)):
    item = _get_or_404(db, Topic, topic_id, "Topic")
    return _update(db, item, payload.model_dump(exclude_unset=True))


@router.delete("/topics/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_topic(topic_id: int, db: Session = Depends(get_db)):
    item = _get_or_404(db, Topic, topic_id, "Topic")
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
