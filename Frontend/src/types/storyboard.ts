/**
 * Storyboard types. These MUST stay in sync with the Pydantic models in
 * backend/app/models/storyboard.py (the backend is the source of truth).
 */

export const TEMPLATE_IDS = [
  "title_card",
  "kinetic_text",
  "floating_objects",
  "stat_counter",
  "comparison",
  "bullet_reveal",
  "quote_card",
  "timeline",
  "process_steps",
  "outro_cta",
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const CAMERAS = ["static", "orbit", "dolly_in", "dolly_out", "fly_through"] as const;
export type Camera = (typeof CAMERAS)[number];

export const TRANSITIONS = ["fade", "slide", "zoom", "glitch"] as const;
export type Transition = (typeof TRANSITIONS)[number];

export const PALETTES = ["neon", "sunset", "ocean", "mono", "custom"] as const;
export type Palette = (typeof PALETTES)[number];

/** Only used when palette === "custom". (Small addition to the spec schema.) */
export interface CustomColors {
  bg: string;
  primary: string;
  accent: string;
}

export interface Theme {
  palette: Palette;
  font: string;
  custom_colors?: CustomColors;
}

export interface MusicConfig {
  track: string | null;
  volume: number; // 0.0 - 1.0
}

export type SceneProps = Record<string, unknown>;

export interface Scene {
  id: number;
  template: TemplateId;
  narration: string;
  voice: string;
  speed: number; // 0.8 - 1.2
  props: SceneProps;
  camera: Camera;
  transition: Transition;
}

export interface Storyboard {
  title: string;
  language: "en";
  theme: Theme;
  music: MusicConfig;
  scenes: Scene[];
}
