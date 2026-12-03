import { Download, Pencil } from "lucide-react";
import { api } from "../lib/api";
import type { Job } from "../types/api";

interface Props {
  job: Job;
  onEdit: () => void;
}

export function ResultView({ job, onEdit }: Props) {
  const src = api.downloadUrl(job.id);
  return (
    <div className="card space-y-4">
      <video
        key={job.updated_at ?? job.id}
        src={src}
        controls
        className="aspect-video w-full rounded-xl bg-black"
      />
      <div className="flex flex-wrap items-center gap-3">
        <a href={src} download={`${job.id}.mp4`} className="btn-primary">
          <Download className="h-4 w-4" /> Download MP4
        </a>
        <button type="button" className="btn-ghost" onClick={onEdit}>
          <Pencil className="h-4 w-4" /> Edit &amp; re-render
        </button>
      </div>
    </div>
  );
}
