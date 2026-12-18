"""Compile and execute C17 DSA submissions in short-lived Docker containers.

Docker must be installed and running locally. User code never runs in FastAPI.
"""
from __future__ import annotations

import shutil
import subprocess
import tempfile
import time
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/dsa-arena", tags=["dsa-arena"])
IMAGE = "gcc:14"
MAX_OUTPUT = 20_000


class RunRequest(BaseModel):
    language: str = Field(default="c", pattern="^c$")
    code: str = Field(min_length=1, max_length=50_000)
    stdin: str = Field(default="", max_length=20_000)


def _docker_command(source_dir: Path) -> list[str]:
    return [
        "docker", "run", "--rm", "-i",
        "--network", "none",
        "--memory=256m", "--memory-swap=256m", "--cpus=1",
        "--pids-limit=64", "--ulimit=nofile=64:64",
        "--read-only", "--tmpfs", "/tmp:rw,nosuid,size=64m",
        "--cap-drop=ALL", "--security-opt=no-new-privileges",
        "--user=65534:65534", "-e", "HOME=/tmp",
        "--mount", f"type=bind,src={source_dir},dst=/workspace,readonly",
        "--workdir", "/workspace", IMAGE,
        "sh", "-lc",
        "gcc -std=c17 -O2 -pipe -Wall -Wextra /workspace/main.c -o /tmp/main && /tmp/main",
    ]


@router.post("/run")
def run_code(payload: RunRequest) -> dict[str, object]:
    if shutil.which("docker") is None:
        raise HTTPException(status_code=503, detail="Docker was not found. Install and start Docker Desktop, then retry.")

    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="studydesk-dsa-") as directory:
        source_dir = Path(directory)
        source = source_dir / "main.c"
        source.write_text(payload.code, encoding="utf-8")
        source.chmod(0o644)
        source_dir.chmod(0o755)

        cidfile = source_dir / "container.cid"
        command = _docker_command(source_dir)
        command[2:2] = ["--cidfile", str(cidfile)]
        try:
            result = subprocess.run(
                command, input=payload.stdin, text=True, capture_output=True,
                timeout=12, check=False,
            )
        except subprocess.TimeoutExpired as exc:
            if cidfile.exists():
                container_id = cidfile.read_text(encoding="utf-8").strip()
                if container_id:
                    subprocess.run(["docker", "kill", container_id], capture_output=True, timeout=3, check=False)
                    subprocess.run(["docker", "rm", "-f", container_id], capture_output=True, timeout=3, check=False)
            captured = exc.stdout or ""
            if isinstance(captured, bytes):
                captured = captured.decode("utf-8", errors="replace")
            return {
                "stdout": captured[:MAX_OUTPUT],
                "stderr": "Execution timed out (12 second limit).",
                "exit_code": None,
                "timed_out": True,
                "duration_ms": round((time.monotonic() - started) * 1000),
            }
        except OSError as exc:
            raise HTTPException(status_code=503, detail=f"Could not start Docker: {exc}") from exc

    stderr = result.stderr
    if result.returncode == 125 and ("Unable to find image" in stderr or "pull access denied" in stderr):
        raise HTTPException(status_code=503, detail=f"Docker image {IMAGE} is missing. Pull it once and retry.")
    return {
        "stdout": result.stdout[:MAX_OUTPUT],
        "stderr": stderr[:MAX_OUTPUT],
        "exit_code": result.returncode,
        "timed_out": False,
        "duration_ms": round((time.monotonic() - started) * 1000),
    }


from datetime import datetime, timezone

from sqlalchemy.orm import Session
from fastapi import Depends
from app.db import get_db
from app.models.learning_extras import DsaPracticeProgress


class ProgressUpdate(BaseModel):
    problem_id: str = Field(min_length=1, max_length=240)
    topic_id: str = Field(min_length=1, max_length=120)
    title: str = Field(min_length=1, max_length=240)
    platform: str = Field(pattern="^(LeetCode|Codeforces)$")
    difficulty: str = Field(pattern="^(Easy|Medium|Hard)$")
    completed: bool


@router.get("/progress")
def list_progress(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.query(DsaPracticeProgress).order_by(DsaPracticeProgress.problem_id.asc()).all()
    return [
        {
            "problem_id": row.problem_id, "topic_id": row.topic_id,
            "title": row.title, "platform": row.platform,
            "difficulty": row.difficulty, "completed": row.completed,
            "updated_at": row.updated_at,
        }
        for row in rows
    ]


@router.put("/progress")
def update_progress(payload: ProgressUpdate, db: Session = Depends(get_db)) -> dict[str, object]:
    row = db.query(DsaPracticeProgress).filter(
        DsaPracticeProgress.problem_id == payload.problem_id
    ).one_or_none()
    if row is None:
        row = DsaPracticeProgress(
            problem_id=payload.problem_id, topic_id=payload.topic_id,
            title=payload.title, platform=payload.platform,
            difficulty=payload.difficulty, completed=payload.completed,
        )
        db.add(row)
    else:
        row.topic_id = payload.topic_id
        row.title = payload.title
        row.platform = payload.platform
        row.difficulty = payload.difficulty
        row.completed = payload.completed
        row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return {
        "problem_id": row.problem_id, "topic_id": row.topic_id,
        "title": row.title, "platform": row.platform,
        "difficulty": row.difficulty, "completed": row.completed,
        "updated_at": row.updated_at,
    }
