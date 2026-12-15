"""Integration tests for local PDF upload and extraction."""

import fitz
import io
import pytest
from fastapi.testclient import TestClient
from pptx import Presentation
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api import documents as documents_api
from app.db import Base, get_db
from app.main import app
from app.models import documents as document_models  # noqa: F401


test_engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)


@event.listens_for(test_engine, "connect")
def enable_test_foreign_keys(dbapi_connection, _connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestingSessionLocal = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)


@pytest.fixture()
def client(tmp_path, monkeypatch):
    Base.metadata.create_all(bind=test_engine)
    monkeypatch.setattr(documents_api, "DOCUMENT_DIR", tmp_path)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


def make_pdf(text: str = "StudyDesk PDF extraction test") -> bytes:
    pdf = fitz.open()
    page = pdf.new_page()
    page.insert_text((72, 72), text)
    contents = pdf.tobytes()
    pdf.close()
    return contents


def test_upload_extracts_page_text_and_lists_document(client):
    response = client.post(
        "/api/v1/documents",
        files={"file": ("lecture-notes.pdf", make_pdf(), "application/pdf")},
    )
    assert response.status_code == 201
    saved = response.json()
    assert saved["original_filename"] == "lecture-notes.pdf"
    assert saved["page_count"] == 1

    detail = client.get(f"/api/v1/documents/{saved['id']}")
    assert detail.status_code == 200
    assert "StudyDesk PDF extraction test" in detail.json()["pages"][0]["text"]
    assert len(client.get("/api/v1/documents").json()) == 1


def test_rejects_non_pdf_and_duplicate_uploads(client):
    invalid = client.post(
        "/api/v1/documents",
        files={"file": ("notes.pdf", b"not a pdf", "application/pdf")},
    )
    assert invalid.status_code == 400

    payload = make_pdf()
    first = client.post(
        "/api/v1/documents",
        files={"file": ("notes.pdf", payload, "application/pdf")},
    )
    duplicate = client.post(
        "/api/v1/documents",
        files={"file": ("copy.pdf", payload, "application/pdf")},
    )
    assert first.status_code == 201
    assert duplicate.status_code == 409


def test_delete_removes_document_and_stored_file(client, tmp_path):
    response = client.post(
        "/api/v1/documents",
        files={"file": ("notes.pdf", make_pdf(), "application/pdf")},
    )
    document = response.json()
    # The storage name is intentionally opaque; find the one uploaded file.
    files = list(tmp_path.glob("*.pdf"))
    assert len(files) == 1
    assert client.delete(f"/api/v1/documents/{document['id']}").status_code == 204
    assert not files[0].exists()
    assert client.get(f"/api/v1/documents/{document['id']}").status_code == 404


def make_pptx(title: str = "Slide extraction test") -> bytes:
    presentation = Presentation()
    slide = presentation.slides.add_slide(presentation.slide_layouts[5])
    textbox = slide.shapes.add_textbox(500000, 500000, 5000000, 1000000)
    textbox.text = title
    output = io.BytesIO()
    presentation.save(output)
    return output.getvalue()


def test_upload_extracts_powerpoint_slide_text(client):
    response = client.post(
        "/api/v1/documents",
        files={
            "file": (
                "lecture-slides.pptx",
                make_pptx("Discrete mathematics — planar graphs"),
                "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            )
        },
    )
    assert response.status_code == 201
    document = response.json()
    assert document["page_count"] == 1
    detail = client.get(f"/api/v1/documents/{document['id']}")
    assert "planar graphs" in detail.json()["pages"][0]["text"]


def test_upload_assigns_document_to_subject_rack(client):
    semester = client.post(
        "/api/v1/semesters",
        json={"name": "Semester 1", "academic_year": "2026-27"},
    )
    subject = client.post(
        "/api/v1/subjects",
        json={
            "semester_id": semester.json()["id"],
            "code": "CS101",
            "name": "Computer Science",
            "credits": 4,
        },
    )
    subject_id = subject.json()["id"]

    uploaded = client.post(
        "/api/v1/documents",
        data={"subject_id": str(subject_id)},
        files={"file": ("lecture.pdf", make_pdf("Subject rack document"), "application/pdf")},
    )
    assert uploaded.status_code == 201
    assert uploaded.json()["subject_id"] == subject_id

    assert len(client.get(f"/api/v1/documents?subject_id={subject_id}").json()) == 1
    assert client.get("/api/v1/documents?subject_id=9999").json() == []
