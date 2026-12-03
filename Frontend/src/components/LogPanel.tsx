import { useEffect, useRef } from "react";
import type { LogLine } from "../types/api";

const LEVEL_COLOR: Record<LogLine["level"], string> = {
  info: "text-zinc-300",
  warn: "text-amber-300",
  error: "text-red-300",
};

export function LogPanel({ logs }: { logs: LogLine[] }) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [logs.length]);

  return (
    <div className="card">
      <h2 className="label">Logs</h2>
      <div className="h-64 overflow-y-auto rounded-lg bg-black/40 p-3 font-mono text-xs leading-relaxed">
        {logs.length === 0 ? (
          <p className="text-zinc-500">Waiting for output…</p>
        ) : (
          logs.map((l, i) => (
            <p key={i} className={LEVEL_COLOR[l.level]}>
              <span className="text-zinc-600">{new Date(l.ts).toLocaleTimeString()} </span>
              {l.stage && <span className="text-violet-400">[{l.stage}] </span>}
              {l.message}
            </p>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
