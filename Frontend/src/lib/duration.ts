import type { Scene } from "../types/storyboard";

/** Typical narration pace at speed 1.0. Rough estimate; real durations come from the audio. */
const WORDS_PER_SECOND = 2.6;
const SCENE_PADDING_SECONDS = 0.4;

export function wordCount(text: string): number {
  return text.trim().match(/\S+/g)?.length ?? 0;
}

export function estimateSceneSeconds(narration: string, speed: number): number {
  const safeSpeed = Math.max(speed, 0.1);
  return wordCount(narration) / (WORDS_PER_SECOND * safeSpeed) + SCENE_PADDING_SECONDS;
}

export function estimateTotalSeconds(scenes: Scene[]): number {
  return scenes.reduce((sum, s) => sum + estimateSceneSeconds(s.narration, s.speed), 0);
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
