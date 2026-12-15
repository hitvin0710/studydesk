"""Upload, extract, index, search, list, and delete local PDF documents."""

import hashlib
import io
import json
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db import DATA_DIR, get_db
from app.models.academic import Subject
from app.models.documents import Document, DocumentChunk, DocumentPage
from app.schemas.documents import DocumentDetail, DocumentRead
from app.schemas.retrieval import DocumentIndexResponse, DocumentSearchResponse, SearchResult
from app.services.embeddings import (
    OllamaEmbeddingClient,
    cosine_similarity,
    serialize_embedding,
    split_page_text,
)
from app.services.ollama import OllamaUnavailableError

router = APIRouter(prefix="/documents", tags=["documents"])
DOCUMENT_DIR = DATA_DIR / "documents"
MAX_UPLOAD_BYTES = 50 * 1024 * 1024


def _extract_document(contents: bytes, extension: str) -> list[str]:
    if extension == ".pdf":
        import fitz

        try:
            with fitz.open(stream=contents, filetype="pdf") as pdf:
                if pdf.is_encrypted:
                    raise HTTPException(
                        status_code=400,
                        detail="Password-protected PDFs are not supported yet.",
                    )
                return [page.get_text("text") for page in pdf]
        except HTTPException:
            raise
        except (fitz.FileDataError, RuntimeError, ValueError) as exc:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is not a readable PDF.",
            ) from exc

    if extension == ".pptx":
        import zipfile

        from pptx import Presentation

        try:
            with zipfile.ZipFile(io.BytesIO(contents)) as archive:
                if "ppt/presentation.xml" not in archive.namelist():
                    raise HTTPException(status_code=400, detail="The uploaded PPTX is invalid.")
            presentation = Presentation(io.BytesIO(contents))
            slides = []
            for slide in presentation.slides:
                blocks = []
                for shape in slide.shapes:
                    if getattr(shape, "has_text_frame", False):
                        value = shape.text.strip()
                        if value:
                            blocks.append(value)
                    if getattr(shape, "has_table", False):
                        for row in shape.table.rows:
                            cells = [cell.text.strip() for cell in row.cells]
                            if any(cells):
                                blocks.append(" | ".join(cells))
                slides.append("\n".join(blocks))
            return slides
        except HTTPException:
            raise
        except (KeyError, OSError, ValueError, zipfile.BadZipFile) as exc:
            raise HTTPException(
                status_code=400,
                detail="The uploaded PPTX is not a readable PowerPoint file.",
            ) from exc

    raise HTTPException(status_code=415, detail="Only PDF and PowerPoint (.pptx) files are supported.")


@router.post("", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    subject_id: int | None = Form(default=None),
    db: Session = Depends(get_db),
):
    if subject_id is not None and db.get(Subject, subject_id) is None:
        raise HTTPException(status_code=404, detail="Subject rack not found.")

    filename = Path(file.filename or "document.pdf").name
    extension = Path(filename).suffix.lower()
    if extension not in {".pdf", ".pptx"}:
        raise HTTPException(status_code=415, detail="Only PDF and PowerPoint (.pptx) files are supported.")

    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Document exceeds the 50 MB upload limit.")
    if extension == ".pdf" and not contents.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="The uploaded file does not have a valid PDF header.")
    if extension == ".pptx" and not contents.startswith(b"PK"):
        raise HTTPException(status_code=400, detail="The uploaded file does not have a valid PPTX archive header.")

    digest = hashlib.sha256(contents).hexdigest()
    if db.query(Document).filter(Document.sha256 == digest).first():
        raise HTTPException(status_code=409, detail="This file is already in your library.")

    page_texts = _extract_document(contents, extension)
    stored_filename = f"{uuid.uuid4().hex}{extension}"
    DOCUMENT_DIR.mkdir(parents=True, exist_ok=True)
    destination = DOCUMENT_DIR / stored_filename
    destination.write_bytes(contents)

    document = Document(
        original_filename=filename,
        stored_filename=stored_filename,
        content_type=(
            "application/pdf" if extension == ".pdf"
            else "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        ),
        size_bytes=len(contents),
        sha256=digest,
        page_count=len(page_texts),
        subject_id=subject_id,
    )
    document.pages = [
        DocumentPage(page_number=index, text=text) for index, text in enumerate(page_texts, start=1)
    ]
    try:
        db.add(document)
        db.commit()
        db.refresh(document)
    except IntegrityError as exc:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=409, detail="This PDF is already in your library.") from exc
    except Exception:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise
    return document


@router.post("/{document_id}/index", response_model=DocumentIndexResponse)
async def index_document(document_id: int, db: Session = Depends(get_db)):
    """Chunk a PDF's extracted pages and persist local Ollama embeddings."""
    document = db.get(Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    passages: list[tuple[int, str]] = []
    for page in document.pages:
        passages.extend((page.page_number, chunk) for chunk in split_page_text(page.text))

    embedding_client = OllamaEmbeddingClient(
        base_url=settings.ollama_base_url,
        timeout=settings.ollama_embedding_timeout_seconds,
    )
    try:
        vectors = await embedding_client.embed(
            [passage for _, passage in passages],
            model=settings.ollama_embedding_model,
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc

    db.query(DocumentChunk).filter(DocumentChunk.document_id == document_id).delete()
    db.add_all(
        [
            DocumentChunk(
                document_id=document_id,
                page_number=page_number,
                chunk_index=index,
                text=passage,
                embedding=serialize_embedding(vector),
                embedding_model=settings.ollama_embedding_model,
            )
            for index, ((page_number, passage), vector) in enumerate(
                zip(passages, vectors, strict=True), start=1
            )
        ]
    )
    db.commit()
    return DocumentIndexResponse(
        document_id=document_id,
        chunks_created=len(passages),
        embedding_model=settings.ollama_embedding_model,
    )


@router.get("/search", response_model=DocumentSearchResponse)
async def search_documents(
    q: str = Query(min_length=2, max_length=2000),
    limit: int = Query(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
):
    """Return the most semantically similar indexed passages with page provenance."""
    embedding_client = OllamaEmbeddingClient(
        base_url=settings.ollama_base_url,
        timeout=settings.ollama_embedding_timeout_seconds,
    )
    try:
        query_vectors = await embedding_client.embed(
            [q],
            model=settings.ollama_embedding_model,
        )
    except OllamaUnavailableError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc

    rows = (
        db.query(DocumentChunk, Document)
        .join(Document, Document.id == DocumentChunk.document_id)
        .filter(DocumentChunk.embedding_model == settings.ollama_embedding_model)
        .all()
    )
    scored: list[tuple[float, DocumentChunk, Document]] = []
    for chunk, document in rows:
        try:
            stored_vector = json.loads(chunk.embedding)
            score = cosine_similarity(query_vectors[0], stored_vector)
        except (ValueError, TypeError):
            continue
        scored.append((score, chunk, document))
    scored.sort(key=lambda item: item[0], reverse=True)

    return DocumentSearchResponse(
        query=q,
        embedding_model=settings.ollama_embedding_model,
        results=[
            SearchResult(
                document_id=document.id,
                document_name=document.original_filename,
                page_number=chunk.page_number,
                chunk_text=chunk.text,
                score=round(score, 6),
            )
            for score, chunk, document in scored[:limit]
        ],
    )


@router.get("", response_model=list[DocumentRead])
def list_documents(subject_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Document)
    if subject_id is not None:
        query = query.filter(Document.subject_id == subject_id)
    return query.order_by(Document.created_at.desc()).all()


@router.get("/{document_id}", response_model=DocumentDetail)
def get_document(document_id: int, db: Session = Depends(get_db)):
    document = db.get(Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    return document


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(document_id: int, db: Session = Depends(get_db)):
    document = db.get(Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    stored_path = DOCUMENT_DIR / document.stored_filename
    db.delete(document)
    db.commit()
    stored_path.unlink(missing_ok=True)
