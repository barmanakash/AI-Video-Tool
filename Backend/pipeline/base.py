"""Stage base class and the context handed to every stage."""

from __future__ import annotations

import os
import time
from abc import ABC, abstractmethod
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, ClassVar

from app.config import Settings
from models.job import Job, StageName

# Overall-progress range (0-100) each stage occupies.
STAGE_RANGES: dict[str, tuple[float, float]] = {
    "ingest": (0.0, 10.0),
    "understand": (10.0, 25.0),
    "storyboard": (25.0, 40.0),
    "review": (40.0, 40.0),
    "voice": (40.0, 60.0),
    "timings": (60.0, 70.0),
    "render": (70.0, 97.0),
    "export": (97.0, 100.0),
}


def write_text_atomic(path: Path, text: str) -> None:
    """Write a file so a crash can never leave a half-written (cache-poisoning) result."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def _noop(_event: dict[str, Any]) -> None:
    return None


@dataclass
class StageContext:
    """What a stage needs. `emit_fn` must be safe to call from any thread."""

    job: Job
    settings: Settings
    workdir: Path
    stage_range: tuple[float, float] = (0.0, 100.0)
    emit_fn: Callable[[dict[str, Any]], None] = field(default=_noop)
    _last_value: float = field(default=-1.0, init=False, repr=False)
    _last_time: float = field(default=0.0, init=False, repr=False)

    def log(self, message: str, level: str = "info") -> None:
        """Send a log line to the UI."""
        self.emit_fn({"message": message, "level": level})

    def progress(self, fraction: float, message: str | None = None) -> None:
        """Report progress within this stage (0.0-1.0). Throttled so it's cheap to call often."""
        fraction = min(max(fraction, 0.0), 1.0)
        lo, hi = self.stage_range
        value = lo + (hi - lo) * fraction
        now = time.monotonic()
        if fraction < 1.0 and value - self._last_value < 0.5 and now - self._last_time < 1.0:
            return
        self._last_value, self._last_time = value, now
        event: dict[str, Any] = {"progress": value}
        if message:
            event["message"] = message
        self.emit_fn(event)

    def set_title(self, title: str) -> None:
        self.emit_fn({"title": title})


class Stage(ABC):
    """One resumable pipeline step. Stages write their output into `ctx.workdir`."""

    name: ClassVar[StageName]
    requires_llm: ClassVar[bool] = False

    @abstractmethod
    def is_done(self, ctx: StageContext) -> bool:
        """True if a valid cached result already exists (the stage will be skipped)."""

    @abstractmethod
    async def run(self, ctx: StageContext) -> None:
        """Do the work. Raise PipelineError for problems the user should see."""
