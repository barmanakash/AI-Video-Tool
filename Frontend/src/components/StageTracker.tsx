import { Check, Loader2, X } from "lucide-react";
import type { Job, JobStage } from "../types/api";
import { STAGES } from "../types/api";

const STAGE_LABELS: Record<JobStage, string> = {
  ingest: "Ingest",
  understand: "Understand",
  storyboard: "Storyboard",
  review: "Review",
  voice: "Voice",
  timings: "Timings",
  render: "Render",
  export: "Export",
};

type StepState = "done" | "active" | "failed" | "pending";

function stepState(job: Job, index: number): StepState {
  if (job.status === "completed") return "done";
  const current = STAGES.indexOf(job.stage);
  if (index < current) return "done";
  if (index > current) return "pending";
  return job.status === "failed" ? "failed" : "active";
}

function StepIcon({ state, index }: { state: StepState; index: number }) {
  const base = "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold";
  switch (state) {
    case "done":
      return (
        <span className={`${base} border-emerald-500/60 bg-emerald-500/15 text-emerald-300`}>
          <Check className="h-4 w-4" />
        </span>
      );
    case "active":
      return (
        <span className={`${base} border-violet-500 bg-violet-500/15 text-violet-200`}>
          <Loader2 className="h-4 w-4 animate-spin" />
        </span>
      );
    case "failed":
      return (
        <span className={`${base} border-red-500/70 bg-red-500/15 text-red-300`}>
          <X className="h-4 w-4" />
        </span>
      );
    default:
      return <span className={`${base} border-zinc-700 text-zinc-500`}>{index + 1}</span>;
  }
}

export function StageTracker({ job }: { job: Job }) {
  const pct = job.status === "completed" ? 100 : Math.max(0, Math.min(100, job.progress));
  const waiting = job.status === "awaiting_review";

  return (
    <div className="card space-y-5">
      <ol className="grid grid-cols-4 gap-y-4 sm:grid-cols-8">
        {STAGES.map((stage, i) => {
          const state = stepState(job, i);
          const label =
            state === "pending" ? "text-zinc-500" : state === "failed" ? "text-red-300" : "text-zinc-200";
          return (
            <li key={stage} className="flex flex-col items-center gap-2 text-center">
              <StepIcon state={waiting && stage === "review" ? "active" : state} index={i} />
              <span className={`text-xs ${label}`}>{STAGE_LABELS[stage]}</span>
            </li>
          );
        })}
      </ol>

      <div>
        <div className="mb-1.5 flex justify-between text-xs text-zinc-400">
          <span>
            {job.status === "completed"
              ? "Done"
              : waiting
                ? "Waiting for your review"
                : job.status === "failed"
                  ? "Failed"
                  : `${STAGE_LABELS[job.stage]}…`}
          </span>
          <span>{Math.round(pct)}%</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-zinc-800"
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              job.status === "failed" ? "bg-red-500" : "bg-gradient-to-r from-violet-500 to-cyan-400"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
