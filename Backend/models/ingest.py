"""Output of the INGEST stage (saved as workspace/<job_id>/ingest.json)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel


class TranscriptSegment(BaseModel):
    """One timed piece of transcript text."""

    start: float
    end: float
    text: str


class VideoMeta(BaseModel):
    """Basic YouTube video metadata."""

    video_id: str
    url: str
    title: str
    channel: str
    duration_seconds: float


class IngestResult(BaseModel):
    """Metadata plus cleaned transcript for one video."""

    meta: VideoMeta
    language: str
    source: Literal["captions", "whisper"]
    auto_generated: bool
    segments: list[TranscriptSegment]

    def full_text(self) -> str:
        """The whole transcript as a single string."""
        return " ".join(s.text for s in self.segments)

    def word_count(self) -> int:
        """Approximate number of words in the transcript."""
        return len(self.full_text().split())
