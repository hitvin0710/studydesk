"""Database engine, ORM base, and request-scoped sessions."""

from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine, event, inspect, text, inspect, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
DATABASE_URL = f"sqlite:///{DATA_DIR / 'studydesk.db'}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


@event.listens_for(engine, "connect")
def enable_sqlite_foreign_keys(dbapi_connection, _connection_record) -> None:
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy models."""


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_db_and_tables() -> None:
    """Create all currently registered local development tables."""
    from app.models import academic, documents, learning, learning_extras  # noqa: F401

    Base.metadata.create_all(bind=engine)
    # Add the optional subject foreign key to existing local databases.
    columns = {column["name"] for column in inspect(engine).get_columns("documents")}
    if "subject_id" not in columns:
        with engine.begin() as connection:
            migration = (
                "ALTER TABLE documents ADD COLUMN subject_id INTEGER "
                + "REFERENCES subjects(id) ON DELETE SET NULL"
            )
            connection.execute(text(migration))
            connection.execute(text("CREATE INDEX IF NOT EXISTS ix_documents_subject_id ON documents (subject_id)"))
