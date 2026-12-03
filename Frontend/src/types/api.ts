import type { Palette } from "./storyboard";

/** Pipeline stages, in order. `review` is the human-in-the-loop pause. */
export const STAGES = [
  "ingest",
  "understand",
  "storyboard",
  "review",
  "voice",
  "timings",
  "render",
  "export",
] as const;
export type JobStage = (typeof STAGES)[number];

export type JobStatus = "queued" | "running" | "awaiting_review" | "completed" | "failed";

export const TONES = ["informative", "casual", "energetic", "dramatic", "professional"] as const;
export type Tone = (typeof TONES)[number];

export interface JobOptions {
  duration_target: number; // seconds, 60-180
  tone: Tone;
  palette: Palette;
  voice: string;
  mode: "auto" | "review";
  quality: "draft" | "final";
}

export interface JobError {
  code: string;
  message: string; // human-readable
  fix?: string | null; // e.g. "Run: ollama pull qwen2.5:7b-instruct"
}

export interface Job {
  id: string;
  url: string;
  title?: string | null;
  status: JobStatus;
  stage: JobStage;
  /** Overall progress, 0-100. */
  progress: number;
  error?: JobError | null;
  options: JobOptions;
  created_at: string;
  updated_at?: string;
}

/** One SSE message from GET /jobs/{id}/events. Every field is optional. */
export interface JobEvent {
  status?: JobStatus;
  stage?: JobStage;
  progress?: number;
  message?: string;
  level?: "info" | "warn" | "error";
  error?: JobError | null;
  ts?: string;
}

export interface LogLine {
  ts: string;
  level: "info" | "warn" | "error";
  message: string;
  stage?: JobStage;
}

export interface Voice {
  id: string; // e.g. "af_heart"
  label: string;
  engine: string; // e.g. "kokoro"
  language: string;
  gender?: string;
}

export interface VoicePreviewRequest {
  text: string;
  voice: string;
  speed: number;
  engine?: string;
}
