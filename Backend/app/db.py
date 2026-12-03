"""SQLite persistence for job state (one short-lived connection per operation)."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import aiosqlite

from models.job import Job, JobError, JobOptions

_SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    title TEXT,
    status TEXT NOT NULL,
    stage TEXT NOT NULL,
    progress REAL NOT NULL DEFAULT 0,
    error_json TEXT,
    options_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
"""

# Whitelist: these are the only fields update() may touch (also keeps SQL safe).
_UPDATABLE = {"title", "status", "stage", "progress", "error"}


def _now() -> str:
    return datetime.now(UTC).isoformat()


def _row_to_job(row: aiosqlite.Row) -> Job:
    return Job(
        id=row["id"],
        url=row["url"],
        title=row["title"],
        status=row["status"],
        stage=row["stage"],
        progress=row["progress"],
        error=JobError.model_validate_json(row["error_json"]) if row["error_json"] else None,
        options=JobOptions.model_validate_json(row["options_json"]),
        created_at=datetime.fromisoformat(row["created_at"]),
        updated_at=datetime.fromisoformat(row["updated_at"]),
    )


class JobStore:
    """Async CRUD for jobs."""

    def __init__(self, path: Path) -> None:
        self.path = path

    async def init(self) -> None:
        """Create the database file and table if needed."""
        self.path.parent.mkdir(parents=True, exist_ok=True)
        async with aiosqlite.connect(self.path) as db:
            await db.execute("PRAGMA journal_mode=WAL")
            await db.executescript(_SCHEMA)
            await db.commit()

    async def create(self, url: str, options: JobOptions) -> Job:
        job_id = uuid.uuid4().hex[:12]
        now = _now()
        async with aiosqlite.connect(self.path) as db:
            await db.execute(
                "INSERT INTO jobs (id, url, title, status, stage, progress, error_json,"
                " options_json, created_at, updated_at) VALUES (?, ?, NULL, 'queued', 'ingest',"
                " 0, NULL, ?, ?, ?)",
                (job_id, url, options.model_dump_json(), now, now),
            )
            await db.commit()
        job = await self.get(job_id)
        assert job is not None
        return job

    async def get(self, job_id: str) -> Job | None:
        async with aiosqlite.connect(self.path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)) as cur:
                row = await cur.fetchone()
        return _row_to_job(row) if row else None

    async def update(self, job_id: str, **fields: Any) -> Job:
        """Set exactly the given fields (None is a valid value, e.g. error=None clears it)."""
        unknown = set(fields) - _UPDATABLE
        if unknown:
            raise ValueError(f"Cannot update fields: {sorted(unknown)}")
        columns: list[str] = []
        values: list[Any] = []
        for key, value in fields.items():
            if key == "error":
                columns.append("error_json = ?")
                values.append(value.model_dump_json() if value is not None else None)
            else:
                columns.append(f"{key} = ?")
                values.append(value)
        columns.append("updated_at = ?")
        values.extend([_now(), job_id])
        async with aiosqlite.connect(self.path) as db:
            await db.execute(f"UPDATE jobs SET {', '.join(columns)} WHERE id = ?", values)
            await db.commit()
        job = await self.get(job_id)
        if job is None:
            raise KeyError(job_id)
        return job

    async def list_active(self) -> list[Job]:
        """Jobs that were queued or running (used to resume work after a restart)."""
        async with aiosqlite.connect(self.path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(
                "SELECT * FROM jobs WHERE status IN ('queued', 'running') ORDER BY created_at"
            ) as cur:
                rows = await cur.fetchall()
        return [_row_to_job(r) for r in rows]
