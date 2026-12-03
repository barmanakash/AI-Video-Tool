import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorBanner } from "../components/ErrorBanner";
import { LogPanel } from "../components/LogPanel";
import { ResultView } from "../components/ResultView";
import { StageTracker } from "../components/StageTracker";
import { StoryboardEditor } from "../components/StoryboardEditor";
import { useJob } from "../hooks/useJob";

export function JobPage() {
  const { id = "" } = useParams();
  const { job, setJob, logs, error } = useJob(id);
  const [editing, setEditing] = useState(false);

  if (error && !job) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <ErrorBanner title="Couldn't load this job" message={error} />
        <Link to="/" className="btn-ghost">
          Back to home
        </Link>
      </div>
    );
  }
  if (!job) {
    return (
      <div className="flex items-center justify-center gap-3 py-24 text-sm text-zinc-400">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading job…
      </div>
    );
  }

  const showEditor = job.status === "awaiting_review" || editing;
  const showResult = job.status === "completed" && !editing;
  const inProgress = job.status === "queued" || job.status === "running";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{job.title ?? "New video"}</h1>
        <p className="truncate text-sm text-zinc-500">{job.url}</p>
      </div>

      <StageTracker job={job} />

      {job.status === "failed" && (
        <ErrorBanner
          title="This job failed"
          message={job.error?.message ?? "An unknown error occurred."}
          fix={job.error?.fix}
        />
      )}

      {showEditor && (
        <StoryboardEditor
          jobId={job.id}
          onApproved={(updated) => {
            setJob(updated);
            setEditing(false);
          }}
        />
      )}

      {showResult && <ResultView job={job} onEdit={() => setEditing(true)} />}

      {(inProgress || job.status === "failed" || logs.length > 0) && <LogPanel logs={logs} />}

      {job.status === "failed" && (
        <Link to="/" className="btn-ghost">
          Start a new job
        </Link>
      )}
    </div>
  );
}
