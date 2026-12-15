"""Upload, extract, list, and delete locally stored PDF documents."""

import hashlib
import uuid
from pathlib import Path

import fitz
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db import DATA_DIR, get_db
from app.models.documents import Document, DocumentPage
from app.schemas.documents import DocumentDetail, DocumentRead

router = APIRouter(prefix="/documents", tags=["documents"])
DOCUMENT_DIR = DATA_DIR / "documents"
MAX_UPLOAD_BYTES = 50 * 1024 * 1024


def _extract_pdf(contents: bytes) -> list[str]:
    try:
        with fitz.open(stream=contents, filetype="pdf") as pdf:
            if pdf.is_encrypted:
                raise HTTPException(status_code=400, detail="Password-protected PDFs are not supported yet.")
            return [page.get_text("text") for page in pdf]
    except HTTPException:
        raise
    except (fitz.FileDataError, RuntimeError, ValueError) as exc:
        raise HTTPException(status_code=400, detail="The uploaded file is not a readable PDF.") from exc


@router.post("", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
async def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    filename = Path(file.filename or "document.pdf").name
    if Path(filename).suffix.lower() != ".pdf":
        raise HTTPException(status_code=415, detail="Only PDF files are supported in this version.")

    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="PDF exceeds the 50 MB upload limit.")
    if not contents.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="The uploaded file does not have a valid PDF header.")

    digest = hashlib.sha256(contents).hexdigest()
    if db.query(Document).filter(Document.sha256 == digest).first():
        raise HTTPException(status_code=409, detail="This PDF is already in your library.")

    page_texts = _extract_pdf(contents)
    stored_filename = f"{uuid.uuid4().hex}.pdf"
    DOCUMENT_DIR.mkdir(parents=True, exist_ok=True)
    destination = DOCUMENT_DIR / stored_filename
    destination.write_bytes(contents)

    document = Document(
        original_filename=filename,
        stored_filename=stored_filename,
        content_type="application/pdf",
        size_bytes=len(contents),
        sha256=digest,
        page_count=len(page_texts),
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


@router.get("", response_model=list[DocumentRead])
def list_documents(db: Session = Depends(get_db)):
    return db.query(Document).order_by(Document.created_at.desc()).all()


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
