import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { errMsg } from "../lib/errors";
import type { Job, JobEvent, LogLine } from "../types/api";

const MAX_LOG_LINES = 500;
const POLL_MS = 4000;

function applyEvent(job: Job, ev: JobEvent): Job {
  return {
    ...job,
    status: ev.status ?? job.status,
    stage: ev.stage ?? job.stage,
    progress: ev.progress ?? job.progress,
    error: ev.error === undefined ? job.error : ev.error,
  };
}

/**
 * Loads a job and keeps it live: SSE for instant updates, plus slow polling as a
 * safety net while the job is running.
 */
export function useJob(id: string) {
  const [job, setJob] = useState<Job | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setJob(await api.getJob(id));
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    }
  }, [id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const source = new EventSource(api.eventsUrl(id));
    source.onmessage = (msg) => {
      let ev: JobEvent;
      try {
        ev = JSON.parse(msg.data) as JobEvent;
      } catch {
        return;
      }
      setJob((prev) => (prev ? applyEvent(prev, ev) : prev));
      if (ev.message) {
        const line: LogLine = {
          ts: ev.ts ?? new Date().toISOString(),
          level: ev.level ?? "info",
          message: ev.message,
          stage: ev.stage,
        };
        setLogs((prev) => [...prev.slice(-(MAX_LOG_LINES - 1)), line]);
      }
      if (ev.status === "completed" || ev.status === "awaiting_review" || ev.status === "failed") {
        void refresh();
      }
    };
    // EventSource reconnects on its own; the polling below covers any gaps.
    return () => source.close();
  }, [id, refresh]);

  const status = job?.status;
  useEffect(() => {
    if (status !== "running" && status !== "queued") return;
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [status, refresh]);

  return { job, setJob, logs, error, refresh };
}
