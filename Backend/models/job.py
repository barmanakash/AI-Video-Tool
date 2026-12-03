"""Job models. Keep in sync with Frontend/src/types/api.ts."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

Tone = Literal["informative", "casual", "energetic", "dramatic", "professional"]
Palette = Literal["neon", "sunset", "ocean", "mono", "custom"]
StageName = Literal[
    "ingest", "understand", "storyboard", "review", "voice", "timings", "render", "export"
]
JobStatus = Literal["queued", "running", "awaiting_review", "completed", "failed"]

# Execution order of the pipeline.
PIPELINE_ORDER: tuple[StageName, ...] = (
    "ingest",
    "understand",
    "storyboard",
    "review",
    "voice",
    "timings",
    "render",
    "export",
)


class JobOptions(BaseModel):
    """User-selected options for one job."""

    duration_target: int = Field(default=90, ge=60, le=180)
    tone: Tone = "informative"
    palette: Palette = "neon"
    voice: str = "af_heart"
    mode: Literal["auto", "review"] = "review"
    quality: Literal["draft", "final"] = "draft"


class JobError(BaseModel):
    """Human-readable error shown in the UI."""

    code: str
    message: str
    fix: str | None = None


class JobCreate(BaseModel):
    """Body of POST /jobs."""

    url: str
    options: JobOptions = Field(default_factory=JobOptions)


class Job(BaseModel):
    """A pipeline job as returned by the API."""

    id: str
    url: str
    title: str | None = None
    status: JobStatus = "queued"
    stage: StageName = "ingest"
    progress: float = 0.0  # overall, 0-100
    error: JobError | None = None
    options: JobOptions = Field(default_factory=JobOptions)
    created_at: datetime
    updated_at: datetime | None = None
