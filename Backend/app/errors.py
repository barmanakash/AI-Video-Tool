"""Errors that carry a human-readable message and fix instructions for the UI."""

from __future__ import annotations

from models.job import JobError


class PipelineError(Exception):
    """A failure the user can understand and (usually) fix."""

    def __init__(self, code: str, message: str, fix: str | None = None) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.fix = fix

    def to_job_error(self) -> JobError:
        return JobError(code=self.code, message=self.message, fix=self.fix)

    def to_detail(self) -> dict[str, str | None]:
        """Shape used as the `detail` of an HTTP error response."""
        return {"code": self.code, "message": self.message, "fix": self.fix}
