"""YouTube URL parsing."""

from __future__ import annotations

import re
from urllib.parse import parse_qs, urlparse

from app.errors import PipelineError

_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
_HOSTS = {
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com",
    "youtu.be",
    "www.youtu.be",
}
_PATH_PREFIXES = {"shorts", "embed", "live", "v"}


def _invalid(detail: str) -> PipelineError:
    return PipelineError(
        "invalid_url",
        detail,
        "Paste a link like https://www.youtube.com/watch?v=VIDEO_ID",
    )


def parse_video_id(url: str) -> str:
    """Extract the 11-character video ID from any common YouTube URL form."""
    raw = url.strip()
    if not raw:
        raise _invalid("Please enter a YouTube link.")
    if "://" not in raw:
        raw = "https://" + raw
    parsed = urlparse(raw)
    host = (parsed.hostname or "").lower()
    if host not in _HOSTS:
        raise _invalid("That doesn't look like a YouTube link.")

    segments = [s for s in parsed.path.split("/") if s]
    candidate: str | None = None
    if host.endswith("youtu.be"):
        candidate = segments[0] if segments else None
    elif segments and segments[0] == "watch":
        candidate = (parse_qs(parsed.query).get("v") or [None])[0]
    elif len(segments) >= 2 and segments[0] in _PATH_PREFIXES:
        candidate = segments[1]

    if not candidate or not _ID_RE.match(candidate):
        raise _invalid("Couldn't find a video in that link (playlists and channels aren't supported).")
    return candidate


def canonical_url(video_id: str) -> str:
    """Standard watch URL for a video ID."""
    return f"https://www.youtube.com/watch?v={video_id}"
