import type { Scene, SceneProps, Storyboard, TemplateId } from "../types/storyboard";
import { estimateTotalSeconds, formatDuration } from "./duration";
import { propsForTemplate, TEMPLATE_META } from "./templates";

export function toList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function cleanProps(template: TemplateId, props: SceneProps): SceneProps {
  const out: SceneProps = { ...props };
  for (const field of TEMPLATE_META[template].fields) {
    const v = props[field.key];
    if (field.kind === "list") {
      out[field.key] = toList(v)
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (typeof v === "string") {
      out[field.key] = v.trim();
    }
  }
  return out;
}

/** Normalise before saving: trim text, drop empty list rows, renumber scene ids 1..n. */
export function cleanStoryboard(sb: Storyboard): Storyboard {
  const track = sb.music.track?.trim();
  return {
    ...sb,
    title: sb.title.trim(),
    music: { ...sb.music, track: track ? track : null },
    scenes: sb.scenes.map((s, i) => ({
      ...s,
      id: i + 1,
      narration: s.narration.trim(),
      props: cleanProps(s.template, s.props),
    })),
  };
}

export function newScene(sb: Storyboard, template: TemplateId = "kinetic_text"): Scene {
  const last = sb.scenes[sb.scenes.length - 1];
  return {
    id: sb.scenes.reduce((max, s) => Math.max(max, s.id), 0) + 1,
    template,
    narration: "",
    voice: last?.voice ?? "af_heart",
    speed: last?.speed ?? 1,
    props: propsForTemplate(template),
    camera: "static",
    transition: "fade",
  };
}

export interface ValidationResult {
  errors: string[]; // block approval
  warnings: string[]; // informational
}

export function validateStoryboard(sb: Storyboard): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (sb.scenes.length === 0) errors.push("Add at least one scene.");
  sb.scenes.forEach((s, i) => {
    if (!s.narration.trim()) errors.push(`Scene ${i + 1} has no narration.`);
  });

  if (sb.scenes.length > 0) {
    if (sb.scenes[0].template !== "title_card") {
      warnings.push("The first scene is usually a title card.");
    }
    if (sb.scenes[sb.scenes.length - 1].template !== "outro_cta") {
      warnings.push("The last scene is usually an outro / CTA.");
    }
  }
  if (sb.scenes.length > 0 && (sb.scenes.length < 6 || sb.scenes.length > 14)) {
    warnings.push(`${sb.scenes.length} scenes: 6-14 works best.`);
  }
  const total = estimateTotalSeconds(sb.scenes);
  if (sb.scenes.length > 0 && (total < 60 || total > 180)) {
    warnings.push(`Estimated length ${formatDuration(total)}: target is 1:00-3:00.`);
  }
  return { errors, warnings };
}

/** Main text of a scene, used for card titles and the static preview. */
export function sceneHeadline(scene: Scene): string {
  const p = scene.props;
  switch (scene.template) {
    case "title_card":
      return str(p.title);
    case "kinetic_text":
      return str(p.text);
    case "stat_counter":
      return `${str(p.prefix)}${p.value ?? ""}${str(p.suffix)} ${str(p.label)}`.trim();
    case "comparison":
      return `${str(p.left_title)} vs ${str(p.right_title)}`;
    case "quote_card":
      return str(p.quote);
    case "outro_cta":
      return str(p.headline);
    default:
      return str(p.heading);
  }
}
