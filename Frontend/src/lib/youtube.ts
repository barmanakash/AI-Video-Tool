const ID = "([A-Za-z0-9_-]{11})";
const PATTERNS = [
  new RegExp(`^https?://(?:www\\.|m\\.|music\\.)?youtube\\.com/watch\\?(?:.*&)?v=${ID}`),
  new RegExp(`^https?://(?:www\\.|m\\.)?youtube\\.com/(?:shorts|embed|live|v)/${ID}`),
  new RegExp(`^https?://youtu\\.be/${ID}`),
];

/** Quick client-side check for instant feedback. The backend is authoritative. */
export function extractVideoId(url: string): string | null {
  const trimmed = url.trim();
  for (const re of PATTERNS) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return null;
}
