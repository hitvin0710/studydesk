"""Safely execute DSA submissions in short-lived, network-isolated Docker containers.

Docker must be installed and running locally. User code never runs in the FastAPI process.
"""
from __future__ import annotations

import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/dsa-arena", tags=["dsa-arena"])

IMAGES = {"python": "python:3.12-alpine", "cpp": "gcc:14"}
MAX_OUTPUT = 20_000


class RunRequest(BaseModel):
    language: Literal["python", "cpp"] = "python"
    code: str = Field(min_length=1, max_length=50_000)
    stdin: str = Field(default="", max_length=20_000)


def _docker_command(language: str, source_dir: Path) -> list[str]:
    common = [
        "docker", "run", "--rm", "-i", "--network", "none",
        "--memory=256m", "--memory-swap=256m", "--cpus=1",
        "--pids-limit=64", "--ulimit=nofile=64:64",
        "--read-only", "--tmpfs", "/tmp:rw,nosuid,size=64m",
        "--cap-drop=ALL", "--security-opt=no-new-privileges",
        "--user=65534:65534", "-e", "HOME=/tmp",
        "-e", "PYTHONDONTWRITEBYTECODE=1",
        "--mount", f"type=bind,src={source_dir},dst=/workspace,readonly",
        "--workdir", "/workspace", IMAGES[language],
    ]
    if language == "python":
        return common + ["python", "-I", "/workspace/main.py"]
    return common + ["sh", "-lc", "g++ -std=c++17 -O2 -pipe /workspace/main.cpp -o /tmp/main && /tmp/main"]


@router.post("/run")
def run_code(payload: RunRequest) -> dict[str, object]:
    if shutil.which("docker") is None:
        raise HTTPException(
            status_code=503,
            detail="Docker was not found. Install and start Docker Desktop, then retry.",
        )

    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="studydesk-dsa-") as directory:
        source_dir = Path(directory)
        filename = "main.py" if payload.language == "python" else "main.cpp"
        source = source_dir / filename
        source.write_text(payload.code, encoding="utf-8")
        source.chmod(0o644)
        source_dir.chmod(0o755)

        cidfile = source_dir / "container.cid"
        command = _docker_command(payload.language, source_dir)
        command[2:2] = ["--cidfile", str(cidfile)]
        try:
            result = subprocess.run(
                command,
                input=payload.stdin,
                text=True,
                capture_output=True,
                timeout=12,
                check=False,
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
        raise HTTPException(
            status_code=503,
            detail=f"Docker image {IMAGES[payload.language]} is missing. Pull it once and retry.",
        )
    return {
        "stdout": result.stdout[:MAX_OUTPUT],
        "stderr": stderr[:MAX_OUTPUT],
        "exit_code": result.returncode,
        "timed_out": False,
        "duration_ms": round((time.monotonic() - started) * 1000),
    }
