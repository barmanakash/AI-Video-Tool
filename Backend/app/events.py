"""In-memory pub/sub used to stream job progress to the browser over SSE."""

from __future__ import annotations

import asyncio
from collections import defaultdict, deque
from typing import Any

Event = dict[str, Any]


class EventBus:
    """Per-job event fan-out with a short history so late subscribers can catch up."""

    def __init__(self, history_size: int = 200) -> None:
        self._subscribers: dict[str, set[asyncio.Queue[Event]]] = defaultdict(set)
        self._history: dict[str, deque[Event]] = defaultdict(lambda: deque(maxlen=history_size))

    def publish(self, job_id: str, event: Event) -> None:
        self._history[job_id].append(event)
        for queue in list(self._subscribers[job_id]):
            queue.put_nowait(event)

    def history(self, job_id: str) -> list[Event]:
        return list(self._history[job_id])

    def subscribe(self, job_id: str) -> asyncio.Queue[Event]:
        queue: asyncio.Queue[Event] = asyncio.Queue()
        self._subscribers[job_id].add(queue)
        return queue

    def unsubscribe(self, job_id: str, queue: asyncio.Queue[Event]) -> None:
        self._subscribers[job_id].discard(queue)
