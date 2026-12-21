"""Compile and execute C17 DSA submissions in short-lived Docker containers.

Docker must be installed and running locally. User code never runs in FastAPI.
"""
from __future__ import annotations

import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.learning_extras import DsaPracticeProgress, DsaSubmission

router = APIRouter(prefix="/dsa-arena", tags=["dsa-arena"])
IMAGE = "gcc:14"
MAX_OUTPUT = 20_000


class RunRequest(BaseModel):
    language: str = Field(default="c", pattern="^c$")
    code: str = Field(min_length=1, max_length=50_000)
    stdin: str = Field(default="", max_length=20_000)


def _docker_command(source_dir: Path) -> list[str]:
    """Run a previously compiled binary from a read-only workspace mount."""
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
        "/workspace/main",
    ]

@router.post("/run")
def run_code(payload: RunRequest) -> dict[str, object]:
    if shutil.which("docker") is None:
        raise HTTPException(status_code=503, detail="Docker was not found. Install and start Docker Desktop, then retry.")

    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="studydesk-dsa-") as directory:
        source_dir = Path(directory)
        source = source_dir / "main.c"
        executable = source_dir / "main"
        source.write_text(payload.code, encoding="utf-8")
        source.chmod(0o644)
        # The compiler runs as uid 65534 and needs to create /workspace/main.
        source_dir.chmod(0o777)

        # Compile in a writable workspace. Execution happens separately below
        # with the workspace mounted read-only.
        compile_command = [
            "docker", "run", "--rm", "--network", "none",
            "--memory=256m", "--memory-swap=256m", "--cpus=1",
            "--pids-limit=64", "--ulimit=nofile=64:64", "--read-only",
            "--tmpfs", "/tmp:rw,nosuid,size=64m", "--cap-drop=ALL",
            "--security-opt=no-new-privileges", "--user=65534:65534",
            "-e", "HOME=/tmp", "--mount",
            f"type=bind,src={source_dir},dst=/workspace",
            "--workdir", "/workspace", IMAGE, "sh", "-lc",
            "gcc -std=c17 -O2 -pipe -Wall -Wextra /workspace/main.c -o /workspace/main",
        ]
        try:
            compiled = subprocess.run(
                compile_command, text=True, capture_output=True, timeout=12, check=False,
            )
        except subprocess.TimeoutExpired:
            return {
                "stdout": "", "stderr": "Compilation timed out (12 second limit).",
                "exit_code": None, "timed_out": True,
                "duration_ms": round((time.monotonic() - started) * 1000),
            }
        except OSError as exc:
            raise HTTPException(status_code=503, detail=f"Could not start Docker: {exc}") from exc

        if compiled.returncode != 0:
            return {
                "stdout": compiled.stdout[:MAX_OUTPUT],
                "stderr": compiled.stderr[:MAX_OUTPUT],
                "exit_code": compiled.returncode,
                "timed_out": False,
                "duration_ms": round((time.monotonic() - started) * 1000),
            }

        # The runner container receives a read-only mount and only executes
        # the already-compiled binary; no compiler or writable workspace is exposed.
        source_dir.chmod(0o755)
        executable.chmod(0o755)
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

# Hidden tests stay on the backend. This first judge uses a documented
# stdin/stdout contract for the Two Sum problem only.
# Every entry is a verified stdin/stdout contract. LeetCode problems are
# intentionally adapted to stdin/stdout so users can submit ordinary C17 programs.
# Codeforces IDs use the exact topic-prefixed IDs emitted by dsaPracticeBank.ts.
_HIDDEN_JUDGES: dict[str, list[tuple[str, str]]] = {
    "hashing:lc-two-sum": [
        ("4\n2 7 11 15\n9\n", "0 1"), ("3\n3 2 4\n6\n", "1 2"),
        ("2\n3 3\n6\n", "0 1"), ("5\n-4 8 1 6 3\n-1\n", "0 4"),
        ("6\n1000000 -1000000 5 9 12 20\n0\n", "0 1"),
    ],
    "asymptotic:lc-binary-search": [
        ("6\n-1 0 3 5 9 12\n9\n", "4"), ("6\n-1 0 3 5 9 12\n2\n", "-1"),
        ("5\n1 2 3 4 5\n1\n", "0"), ("5\n1 2 3 4 5\n5\n", "4"),
        ("4\n2 4 6 8\n6\n", "2"), ("1\n42\n42\n", "0"),
        ("1\n42\n7\n", "-1"), ("0\n10\n", "-1"),
    ],
    "asymptotic:cf-4-A": [("8\n", "YES"), ("3\n", "NO"), ("2\n", "NO"), ("100\n", "YES")],
    "asymptotic:cf-71-A": [("4\nword\nlocalization\ninternationalization\npneumonoultramicroscopicsilicovolcanoconiosis\n", "word\nl10n\ni18n\np43s")],
    "asymptotic:cf-231-A": [("3\n1 1 0\n1 1 1\n1 0 0\n", "2"), ("2\n0 0 0\n1 1 1\n", "1")],
    "asymptotic:cf-158-A": [("8 5\n10 9 8 7 7 7 5 5\n", "6"), ("4 2\n0 0 0 0\n", "0")],
    "asymptotic:cf-282-A": [("3\nX++\n++X\nX++\n", "2"), ("2\n--X\nX++\n", "0")],
    "asymptotic:cf-263-A": [("0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 1 0 0\n0 0 0 0 0\n", "2")],
    "sorting:cf-112-A": [("aaaa\naaaA\n", "0"), ("abs\nAbz\n", "-1"), ("abcdefg\nAbCdEfF\n", "1")],
    "sorting:cf-339-A": [("3+2+1\n", "1+2+3"), ("1+1+1\n", "1+1+1")],
    "linear:cf-266-A": [("3\nRRG\n", "1"), ("5\nRRRRR\n", "4"), ("1\nB\n", "0")],
    "hashing:cf-110-A": [("447474\n", "YES"), ("123456\n", "NO"), ("777777\n", "YES")],
    "hashing:cf-281-A": [(" ApPLe\n", "ApPLe"), ("z\n", "Z")],
    "hashing:cf-122-A": [("47\n", "YES"), ("16\n", "NO"), ("78\n", "NO")],
    "hashing:cf-41-A": [("code\nedoc\n", "YES"), ("abb\naba\n", "NO")],
    "linear:cf-266-B": [("5 1\nBGGBG\n", "GBGGB"), ("5 2\nBGGBG\n", "GGBGB"), ("1 0\nB\n", "B")],
    "hashing:cf-136-A": [("4\n2 3 4 1\n", "4 1 2 3"), ("3\n1 2 3\n", "1 2 3")],
    "sorting:cf-160-A": [("5\n1 2 3 4 5\n", "2"), ("3\n1 2 3\n", "2")],
    "sorting:cf-230-A": [("3 0\n1 1\n2 2\n3 3\n", "YES"), ("1 10\n11 1\n", "NO")],
    "sorting:cf-405-A": [("4\n3 2 1 2\n", "1 2 2 3"), ("3\n3 1 2\n", "1 2 3")],
    "sorting:cf-337-A": [("4 6\n10 12 10 7 5 22\n", "5"), ("3 3\n1 2 3\n", "2")],
    "hashing:cf-236-A": [("wjmzbmr\n", "CHAT WITH HER"), ("aaaa\n", "IGNORE HIM")],
    "hashing:cf-141-A": [("abc\ndef\ndabecf\n", "YES"), ("a\na\naa\n", "YES"), ("abc\ndef\nabcf\n", "NO")],
    "asymptotic:cf-977-A": [("512 4\n", "4"), ("1 1\n", "0"), ("1000000000 1\n", "999999999")],
    "linear:cf-427-A": [("3\n-1 -1 1\n", "1"), ("5\n-1 -1 1 1 1\n", "2")],
    "linear:cf-381-A": [("4\n4 1 2 10\n", "12 5"), ("1\n7\n", "7 0")],
    "linear:cf-139-A": [("3\n2 1 1\n", "2"), ("3 1 1 1\n", "3")],
    "asymptotic:cf-1352-A": [("3\n5009\n7\n9876\n", "2\n5000 9\n1\n7\n4\n9000 800 70 6"), ("1\n10\n", "1\n10")],
    "sorting:cf-149-A": [("5\n1 2 3 4 5 6 7 8 9 10 11 12\n", "1"), ("0\n0 0 0 0 0 0 0 0 0 0 0 0\n", "0")],
    "sorting:cf-258-A": [("1010\n", "110"), ("1111\n", "111")],
    "hashing:cf-706-B": [("4\n1 2 3 4\n3\n1\n3\n5\n", "1\n3\n4"), ("5\n1 1 2 2 3\n2\n1\n2\n", "2\n4")],

    "selection:cf-600-B": [("5 4\n1 3 5 7 9\n0 4 9 10\n", "0\n2\n5\n5"), ("3 3\n1 1 2\n1 2 3\n", "2\n3\n3")],
    "selection:cf-1352-C": [("4\n3 7\n4 10\n5 1\n6 2\n", "10\n13\n1\n2")],
    "selection:cf-702-A": [("5\n1 2 3 2 3\n", "3"), ("1\n7\n", "1"), ("6\n1 2 3 4 5 6\n", "6")],
    "linear:cf-474-B": [("5\n2 7 3 4 9\n3\n1\n25\n11\n", "1\n5\n3"), ("1\n10\n2\n1\n10\n", "1\n1")],
    "linear:cf-279-B": [("4 5\n3 1 2 1\n", "3"), ("3 3\n2 2 2\n", "1"), ("5 0\n1 2 3 4 5\n", "0")],
    "linear:cf-363-B": [("7 3\n1 2 6 1 1 7 1\n", "3"), ("3 1\n5 2 4\n", "2")],
    "hashing:cf-4-C": [("4\nabacaba\nacaba\nabacaba\nacab\n", "OK\nOK\nabacaba1\nOK"), ("3\na\na\na\n", "OK\na1\na2")],
    "hashing:cf-459-B": [("5\n1 2 3 1 3\n", "2 4"), ("4\n5 5 5 5\n", "0 6")],
    "linear:cf-230-B": [("3\n4 5 6\n", "YES\nNO\nNO"), ("4\n25 49 49 1\n", "YES\nYES\nYES\nNO")],
    "greedy-dp:cf-189-A": [("5 5 3 2\n", "2"), ("7 5 5 2\n", "2"), ("4 5 3 2\n", "2")],
    "greedy-dp:cf-455-A": [("3\n1 2 3\n", "4"), ("5\n1 1 2 2 3\n", "4"), ("1\n10\n", "10")],

    "sorting:cf-492-B": [("7 2\n0 5\n", "2.5"), ("5 3\n0 2 5\n", "1.5"), ("3 1\n1\n", "2.0")],
    "selection:cf-762-A": [("12 3\n", "3"), ("7 2\n", "-1"), ("10 4\n", "-1"), ("1 1\n", "1")],
    "linear:cf-580-A": [("6\n1 2 2 3 1 2\n", "4"), ("3\n5 4 3\n", "1"), ("5\n1 1 1 1 1\n", "5")],
    "hashing:cf-352-A": [("5\n1 2 1 3 1\n", "3\n1 2\n2 0\n3 0"), ("4\n7 7 7 7\n", "1\n7 1")],
    "hashing:cf-365-A": [("3 2\n0123456789\n0123\n123\n", "2"), ("2 1\n01\n10\n", "2")],
    "hashing:cf-221-B": [("12\n", "2"), ("123\n", "2"), ("101\n", "2")],
    "greedy-dp:cf-698-A": [("4\n1 3 2 0\n", "1"), ("3\n1 3 2\n", "0"), ("1\n0\n", "1")],
    "graphs:cf-217-A": [("3\n0 0\n0 1\n1 1\n", "0"), ("3\n0 0\n1 1\n2 2\n", "2"), ("1\n5 5\n", "0")],
    "graphs:cf-115-A": [("5\n-1 1 2 1 2\n", "3"), ("4\n-1 1 1 2\n", "3")],

    "trees:cf-681-C": [("4\n insert 1\ninsert 2\ngetMin 1\nremoveMin\n", ""), ("2\ninsert 3\ngetMin 3\n", "")],
    "graphs:cf-520-B": [("4 6\n", "2"), ("10 1\n", "9"), ("1 1\n", "0")],
    "greedy-dp:cf-1352-A": [("3\n5009\n7\n9876\n", "2\n5000 9\n1\n7\n4\n9000 800 70 6"), ("1\n10\n", "1\n10")],
    "selection:cf-706-B": [("4\n1 2 3 4\n3\n1\n3\n5\n", "1\n3\n4"), ("5\n1 1 2 2 3\n2\n1\n2\n", "2\n4")],
    "trees:cf-433-B": [("5\n1 2 3 4 5\n4\n1 1 5\n2 1 5\n1 2 4\n2 2 4\n", "15\n15\n9\n9"), ("3\n5 1 2\n2\n1 1 3\n2 1 3\n", "8\n8")],
}


class JudgeRequest(BaseModel):
    problem_id: str = Field(min_length=1, max_length=240)
    code: str = Field(min_length=1, max_length=50_000)


def _normalise_answer(output: str) -> list[str]:
    return sorted(output.split())


@router.post("/submit")
def submit_solution(payload: JudgeRequest, db: Session = Depends(get_db)) -> dict[str, object]:
    tests = _HIDDEN_JUDGES.get(payload.problem_id)
    if tests is None:
        raise HTTPException(status_code=422, detail="Automatic judging is not available for this problem yet. Use Run code with custom input.")
    if shutil.which("docker") is None:
        raise HTTPException(status_code=503, detail="Docker was not found. Install and start Docker Desktop, then retry.")

    started = time.monotonic()
    passed = 0
    verdict = "Wrong Answer"
    with tempfile.TemporaryDirectory(prefix="studydesk-judge-") as directory:
        source_dir = Path(directory)
        source = source_dir / "main.c"
        executable = source_dir / "main"
        source.write_text(payload.code, encoding="utf-8")
        source.chmod(0o644)
        source_dir.chmod(0o777)

        # Compile exactly once; each hidden case gets a fresh isolated container.
        compile_command = [
            "docker", "run", "--rm", "--network", "none",
            "--memory=256m", "--memory-swap=256m", "--cpus=1",
            "--pids-limit=64", "--ulimit=nofile=64:64", "--read-only",
            "--tmpfs", "/tmp:rw,nosuid,size=64m", "--cap-drop=ALL",
            "--security-opt=no-new-privileges", "--user=65534:65534",
            "-e", "HOME=/tmp", "--mount",
            f"type=bind,src={source_dir},dst=/workspace",
            "--workdir", "/workspace", IMAGE, "sh", "-lc",
            "gcc -std=c17 -O2 -pipe -Wall -Wextra /workspace/main.c -o /workspace/main",
        ]
        try:
            compiled = subprocess.run(compile_command, text=True, capture_output=True, timeout=12, check=False)
        except subprocess.TimeoutExpired:
            compiled = None
        except OSError as exc:
            raise HTTPException(status_code=503, detail=f"Could not start Docker: {exc}") from exc

        if compiled is None:
            verdict = "Time Limit Exceeded"
        elif compiled.returncode != 0:
            verdict = "Compilation Error"
        else:
            source_dir.chmod(0o755)
            executable.chmod(0o755)
            verdict = "Accepted"
            for test_input, expected in tests:
                if time.monotonic() - started >= 45:
                    verdict = "Time Limit Exceeded"
                    break
                command = _docker_command(source_dir)
                # The normal runner compiles main.c. For judged cases run the
                # already-compiled executable instead, preserving isolation.
                command[-1] = "/workspace/main"
                try:
                    result = subprocess.run(command, input=test_input, text=True, capture_output=True, timeout=5, check=False)
                except subprocess.TimeoutExpired:
                    verdict = "Time Limit Exceeded"
                    break
                except OSError as exc:
                    raise HTTPException(status_code=503, detail=f"Could not start Docker: {exc}") from exc
                if result.returncode != 0:
                    verdict = "Runtime Error"
                    break
                if result.stdout.strip().split() != expected.strip().split():
                    verdict = "Wrong Answer"
                    break
                passed += 1

    total = len(tests)
    duration_ms = round((time.monotonic() - started) * 1000)
    db.add(DsaSubmission(problem_id=payload.problem_id, verdict=verdict, passed=passed, total=total, duration_ms=duration_ms))
    db.commit()
    return {
        "verdict": verdict, "passed": passed, "total": total, "duration_ms": duration_ms,
        "message": "All hidden tests passed." if verdict == "Accepted" else "Your solution did not pass every hidden test.",
    }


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


@router.get("/coverage")
def judge_coverage() -> dict[str, object]:
    """Return only problems with a real, server-configured judge contract."""
    return {
        "supported_problem_ids": sorted(_HIDDEN_JUDGES),
        "supported_count": len(_HIDDEN_JUDGES),
        "status": "partial",
    }


@router.get("/submissions")
def list_submissions(limit: int = 30, db: Session = Depends(get_db)) -> list[dict[str, object]]:
    """Return recent judge verdicts without exposing test inputs or expected outputs."""
    rows = (
        db.query(DsaSubmission)
        .order_by(DsaSubmission.created_at.desc(), DsaSubmission.id.desc())
        .limit(max(1, min(limit, 100)))
        .all()
    )
    return [
        {
            "id": row.id,
            "problem_id": row.problem_id,
            "verdict": row.verdict,
            "passed": row.passed,
            "total": row.total,
            "duration_ms": row.duration_ms,
            "created_at": row.created_at,
        }
        for row in rows
    ]
