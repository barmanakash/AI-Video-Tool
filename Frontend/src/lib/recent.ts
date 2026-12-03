/** Remembers recently created jobs in this browser (the API has no "list jobs" endpoint). */
const KEY = "ai-video-agent:recent-jobs";
const MAX = 8;

export interface RecentJob {
  id: string;
  url: string;
  created_at: string;
}

export function getRecentJobs(): RecentJob[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as RecentJob[]) : [];
  } catch {
    return [];
  }
}

export function rememberJob(job: RecentJob): void {
  try {
    const next = [job, ...getRecentJobs().filter((j) => j.id !== job.id)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: not critical */
  }
}
