import type {
  Job,
  JobOptions,
  Voice,
  VoicePreviewRequest,
} from "../types/api";
import type { Storyboard } from "../types/storyboard";

/** All calls go through the Vite proxy (/api -> backend), so no hosts are hardcoded. */
const BASE = "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, init);
  } catch {
    throw new ApiError(
      "Cannot reach the backend. Make sure it is running (start everything with the dev script).",
      0,
    );
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      const d = body?.detail;
      detail = typeof d === "string" ? d : (d?.message ?? JSON.stringify(d ?? body));
    } catch {
      /* response was not JSON */
    }
    throw new ApiError(detail || `Request failed (${res.status})`, res.status);
  }
  return res;
}

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await request(path, init);
  return (await res.json()) as T;
}

function withBody(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const api = {
  createJob: (url: string, options: JobOptions) =>
    json<Job>("/jobs", withBody("POST", { url, options })),
  getJob: (id: string) => json<Job>(`/jobs/${id}`),
  getStoryboard: (id: string) => json<Storyboard>(`/jobs/${id}/storyboard`),
  saveStoryboard: (id: string, storyboard: Storyboard) =>
    json<Storyboard>(`/jobs/${id}/storyboard`, withBody("PUT", storyboard)),
  approve: (id: string) => json<Job>(`/jobs/${id}/approve`, { method: "POST" }),
  listVoices: () => json<Voice[]>("/voices"),
  /** Returns raw audio (WAV) for the given text. */
  previewVoice: async (body: VoicePreviewRequest): Promise<Blob> => {
    const res = await request("/voices/preview", withBody("POST", body));
    return res.blob();
  },
  downloadUrl: (id: string) => `${BASE}/jobs/${id}/download`,
  eventsUrl: (id: string) => `${BASE}/jobs/${id}/events`,
};
