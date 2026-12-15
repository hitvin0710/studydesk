"""Notes, concept graph and spaced-repetition endpoints."""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.academic import Topic
from app.models.learning_extras import Concept, ConceptLink, RevisionItem, StudyNote
from app.schemas.learning_extras import (
    ConceptCreate,
    ConceptGraphResponse,
    ConceptLinkCreate,
    NoteCreate,
    NoteRead,
    NoteUpdate,
    RevisionCreate,
    RevisionRead,
    RevisionReview,
)

router = APIRouter(tags=["knowledge and revision"])


@router.post("/notes", response_model=NoteRead)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    row = StudyNote(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/notes", response_model=list[NoteRead])
def list_notes(topic_id: int | None = None, subject_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(StudyNote)
    if topic_id is not None:
        query = query.filter(StudyNote.topic_id == topic_id)
    if subject_id is not None:
        query = query.filter(StudyNote.subject_id == subject_id)
    return query.order_by(StudyNote.updated_at.desc()).all()


@router.patch("/notes/{note_id}", response_model=NoteRead)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db)):
    row = db.get(StudyNote, note_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Note not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/notes/{note_id}", status_code=204)
def delete_note(note_id: int, db: Session = Depends(get_db)):
    row = db.get(StudyNote, note_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Note not found.")
    db.delete(row)
    db.commit()


@router.post("/revision/items", response_model=RevisionRead)
def create_revision_item(payload: RevisionCreate, db: Session = Depends(get_db)):
    if db.get(Topic, payload.topic_id) is None:
        raise HTTPException(status_code=404, detail="Topic not found.")
    existing = db.query(RevisionItem).filter(RevisionItem.topic_id == payload.topic_id).first()
    if existing is not None:
        return existing
    row = RevisionItem(topic_id=payload.topic_id)
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/revision/due", response_model=list[RevisionRead])
def list_due_revisions(subject_id: int | None = None, db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    query = db.query(RevisionItem).join(Topic, Topic.id == RevisionItem.topic_id)
    if subject_id is not None:
        from app.models.academic import Unit
        query = query.join(Unit, Unit.id == Topic.unit_id).filter(Unit.subject_id == subject_id)
    return query.filter(RevisionItem.due_at <= now).order_by(RevisionItem.due_at.asc()).all()


@router.post("/revision/items/{item_id}/review", response_model=RevisionRead)
def review_revision_item(item_id: int, payload: RevisionReview, db: Session = Depends(get_db)):
    row = db.get(RevisionItem, item_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Revision item not found.")
    quality = payload.quality
    if quality < 3:
        row.repetitions = 0
        row.interval_days = 1
    else:
        if row.repetitions == 0:
            row.interval_days = 1
        elif row.repetitions == 1:
            row.interval_days = 6
        else:
            row.interval_days = max(1, row.interval_days * row.ease_factor)
        row.repetitions += 1
    row.ease_factor = max(
        1.3,
        row.ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
    )
    now = datetime.now(timezone.utc)
    row.last_reviewed_at = now
    row.last_quality = quality
    row.due_at = now + timedelta(days=row.interval_days)
    db.commit()
    db.refresh(row)
    return row


@router.post("/concepts")
def create_concept(payload: ConceptCreate, db: Session = Depends(get_db)):
    if payload.topic_id is not None and db.get(Topic, payload.topic_id) is None:
        raise HTTPException(status_code=404, detail="Topic not found.")
    row = Concept(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "title": row.title, "description": row.description, "topic_id": row.topic_id}


@router.post("/concept-links")
def create_concept_link(payload: ConceptLinkCreate, db: Session = Depends(get_db)):
    if payload.source_id == payload.target_id:
        raise HTTPException(status_code=400, detail="A concept cannot link to itself.")
    if db.get(Concept, payload.source_id) is None or db.get(Concept, payload.target_id) is None:
        raise HTTPException(status_code=404, detail="Source or target concept not found.")
    row = ConceptLink(**payload.model_dump())
    db.add(row)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=409, detail="This concept relationship already exists.")
    db.refresh(row)
    return {"id": row.id, **payload.model_dump()}


@router.get("/analytics/knowledge-graph", response_model=ConceptGraphResponse)
def get_knowledge_graph(subject_id: int | None = None, db: Session = Depends(get_db)):
    node_query = db.query(Concept)
    if subject_id is not None:
        from app.models.academic import Unit
        node_query = node_query.join(Topic, Topic.id == Concept.topic_id).join(Unit, Unit.id == Topic.unit_id).filter(Unit.subject_id == subject_id)
    nodes = node_query.order_by(Concept.title.asc()).all()
    node_ids = {node.id for node in nodes}
    edges = [edge for edge in db.query(ConceptLink).all() if edge.source_id in node_ids and edge.target_id in node_ids]
    return ConceptGraphResponse(
        nodes=[{"id": node.id, "title": node.title, "description": node.description, "topic_id": node.topic_id} for node in nodes],
        edges=[{"id": edge.id, "source": edge.source_id, "target": edge.target_id, "relation": edge.relation} for edge in edges],
    )
