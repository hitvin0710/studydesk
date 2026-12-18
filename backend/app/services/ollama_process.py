"""On-demand lifecycle management for a user-installed Ollama app."""

import asyncio
import os
import platform
import shutil

import httpx

from app.core.config import settings


class OllamaProcessManager:
    def __init__(self) -> None:
        self._started_by_studydesk = False
        self._lock = asyncio.Lock()

    async def _is_available(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=1.5) as client:
                response = await client.get(settings.ollama_base_url.rstrip("/") + "/api/tags")
                return response.is_success
        except httpx.HTTPError:
            return False

    async def ensure_running(self) -> None:
        if await self._is_available():
            return
        if platform.system() != "Darwin":
            raise RuntimeError("Ollama is not running. Automatic app launch is currently supported on macOS.")
        async with self._lock:
            if await self._is_available():
                return
            if not shutil.which("open"):
                raise RuntimeError("The macOS 'open' command is unavailable; start Ollama manually.")
            try:
                process = await asyncio.create_subprocess_exec(
                    "open", "-a", "Ollama",
                    stdout=asyncio.subprocess.DEVNULL,
                    stderr=asyncio.subprocess.DEVNULL,
                )
                await process.wait()
            except OSError as exc:
                raise RuntimeError("Could not launch the Ollama app. Make sure it is installed in Applications.") from exc

            for _ in range(30):
                if await self._is_available():
                    self._started_by_studydesk = True
                    return
                await asyncio.sleep(1)
            raise RuntimeError("Ollama did not become ready. Open the Ollama app manually and try again.")

    async def stop_if_owned(self) -> bool:
        async with self._lock:
            if not self._started_by_studydesk:
                return False
            if platform.system() != "Darwin":
                self._started_by_studydesk = False
                return False
            try:
                process = await asyncio.create_subprocess_exec(
                    "osascript", "-e", 'tell application "Ollama" to quit',
                    stdout=asyncio.subprocess.DEVNULL,
                    stderr=asyncio.subprocess.DEVNULL,
                )
                await process.wait()
            except OSError:
                return False
            self._started_by_studydesk = False
            return True


ollama_process_manager = OllamaProcessManager()
