import { Loader2, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorBanner } from "../components/ErrorBanner";
import { VoicePreviewButton } from "../components/VoicePreviewButton";
import { VoiceSelect } from "../components/VoiceSelect";
import { api } from "../lib/api";
import { errMsg } from "../lib/errors";
import { getRecentJobs, rememberJob } from "../lib/recent";
import { extractVideoId } from "../lib/youtube";
import { TONES, type JobOptions } from "../types/api";
import { PALETTES } from "../types/storyboard";

const DEFAULT_OPTIONS: JobOptions = {
  duration_target: 90,
  tone: "informative",
  palette: "neon",
  voice: "af_heart",
  mode: "review",
  quality: "draft",
};

const VOICE_SAMPLE = "Hi there! This is how your narration will sound in the finished video.";

export function HomePage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [options, setOptions] = useState<JobOptions>(DEFAULT_OPTIONS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recent = getRecentJobs();

  const set = <K extends keyof JobOptions>(key: K, value: JobOptions[K]) =>
    setOptions((o) => ({ ...o, [key]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!extractVideoId(url)) {
      setError("That doesn't look like a YouTube video link. Paste a full youtube.com or youtu.be URL.");
      return;
    }
    setSubmitting(true);
    try {
      const job = await api.createJob(url.trim(), options);
      rememberJob({ id: job.id, url: job.url, created_at: job.created_at });
      navigate(`/jobs/${job.id}`);
    } catch (err) {
      setError(errMsg(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
          Turn any YouTube video into a 3D explainer
        </h1>
        <p className="text-zinc-400">
          Paste a link. Everything runs on your machine: local LLM, local voice, local rendering.
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="card space-y-6">
        <div>
          <label className="label" htmlFor="url">
            YouTube link
          </label>
          <input
            id="url"
            className="input py-3 text-base"
            placeholder="https://www.youtube.com/watch?v=..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            autoFocus
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="duration">
              Target length ({options.duration_target}s)
            </label>
            <input
              id="duration"
              type="range"
              min={60}
              max={180}
              step={10}
              value={options.duration_target}
              onChange={(e) => set("duration_target", Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </div>
          <div>
            <label className="label" htmlFor="tone">
              Tone
            </label>
            <select
              id="tone"
              className="input"
              value={options.tone}
              onChange={(e) => set("tone", e.target.value as JobOptions["tone"])}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="palette">
              Palette
            </label>
            <select
              id="palette"
              className="input"
              value={options.palette}
              onChange={(e) => set("palette", e.target.value as JobOptions["palette"])}
            >
              {PALETTES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="voice">
              Voice
            </label>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <VoiceSelect id="voice" value={options.voice} onChange={(v) => set("voice", v)} />
              </div>
              <VoicePreviewButton text={VOICE_SAMPLE} voice={options.voice} label="Play" />
            </div>
          </div>
          <div>
            <span className="label">Workflow</span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["review", "Review first"],
                  ["auto", "Fully automatic"],
                ] as const
              ).map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set("mode", value)}
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    options.mode === value
                      ? "border-violet-500 bg-violet-500/15 text-violet-100"
                      : "border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Quality</span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["draft", "Draft (720p)"],
                  ["final", "Final (1080p)"],
                ] as const
              ).map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set("quality", value)}
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    options.quality === value
                      ? "border-violet-500 bg-violet-500/15 text-violet-100"
                      : "border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && <ErrorBanner message={error} />}

        <button type="submit" className="btn-primary w-full py-3 text-base" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Generate video
        </button>
      </form>

      {recent.length > 0 && (
        <div className="space-y-2">
          <h2 className="label">Recent jobs</h2>
          <ul className="space-y-2">
            {recent.map((j) => (
              <li key={j.id}>
                <Link
                  to={`/jobs/${j.id}`}
                  className="flex items-center justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm transition hover:border-zinc-700"
                >
                  <span className="truncate text-zinc-300">{j.url}</span>
                  <span className="shrink-0 text-xs text-zinc-500">
                    {new Date(j.created_at).toLocaleString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
