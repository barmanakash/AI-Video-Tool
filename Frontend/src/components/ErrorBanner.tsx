import { AlertTriangle } from "lucide-react";

interface Props {
  title?: string;
  message: string;
  /** Optional fix instructions, e.g. "ollama pull qwen2.5:7b-instruct". */
  fix?: string | null;
  tone?: "error" | "warning";
}

export function ErrorBanner({ title, message, fix, tone = "error" }: Props) {
  const colors =
    tone === "error"
      ? "border-red-900/60 bg-red-950/40 text-red-200"
      : "border-amber-900/60 bg-amber-950/30 text-amber-200";
  return (
    <div role="alert" className={`flex gap-3 rounded-xl border p-4 text-sm ${colors}`}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <p className="break-words">{message}</p>
        {fix && (
          <p className="break-words text-zinc-300">
            <span className="font-medium">How to fix: </span>
            <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">{fix}</code>
          </p>
        )}
      </div>
    </div>
  );
}
