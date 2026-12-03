import type { SceneProps, TemplateId } from "../types/storyboard";

export type FieldKind = "text" | "textarea" | "number" | "list";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
}

export interface TemplateMeta {
  label: string;
  description: string;
  fields: FieldDef[];
  defaults: SceneProps;
}

/**
 * Editor metadata for every scene template. The prop keys here are the contract with the
 * Remotion templates and the backend per-template Pydantic models: if you add or rename
 * a prop, change it in all three places.
 */
export const TEMPLATE_META: Record<TemplateId, TemplateMeta> = {
  title_card: {
    label: "Title card",
    description: "3D extruded title over a particle background",
    fields: [
      { key: "title", label: "Title", kind: "text" },
      { key: "subtitle", label: "Subtitle", kind: "text" },
    ],
    defaults: { title: "Untitled", subtitle: "" },
  },
  kinetic_text: {
    label: "Kinetic text",
    description: "Words pop in on the beat of the narration",
    fields: [
      { key: "text", label: "Text", kind: "textarea" },
      {
        key: "emphasis",
        label: "Emphasised words",
        kind: "list",
        hint: "One word per line",
      },
    ],
    defaults: { text: "", emphasis: [] },
  },
  floating_objects: {
    label: "Floating objects",
    description: "Icons or shapes orbiting with parallax",
    fields: [
      { key: "heading", label: "Heading", kind: "text" },
      { key: "icons", label: "Icons", kind: "list", hint: "One icon name or emoji per line" },
    ],
    defaults: { heading: "", icons: [] },
  },
  stat_counter: {
    label: "Stat counter",
    description: "Animated count-up with 3D bars or rings",
    fields: [
      { key: "value", label: "Value", kind: "number" },
      { key: "prefix", label: "Prefix", kind: "text", hint: 'e.g. "$"' },
      { key: "suffix", label: "Suffix", kind: "text", hint: 'e.g. "%" or "M"' },
      { key: "label", label: "Label", kind: "text" },
    ],
    defaults: { value: 100, prefix: "", suffix: "", label: "" },
  },
  comparison: {
    label: "Comparison",
    description: "Two-sided A vs B with sliding panels",
    fields: [
      { key: "left_title", label: "Left title", kind: "text" },
      { key: "left_points", label: "Left points", kind: "list", hint: "One per line" },
      { key: "right_title", label: "Right title", kind: "text" },
      { key: "right_points", label: "Right points", kind: "list", hint: "One per line" },
    ],
    defaults: { left_title: "A", left_points: [], right_title: "B", right_points: [] },
  },
  bullet_reveal: {
    label: "Bullet reveal",
    description: "3-5 points revealing one by one on 3D cards",
    fields: [
      { key: "heading", label: "Heading", kind: "text" },
      { key: "bullets", label: "Bullets", kind: "list", hint: "3-5 lines, one per bullet" },
    ],
    defaults: { heading: "", bullets: [] },
  },
  quote_card: {
    label: "Quote card",
    description: "Large quote with attribution",
    fields: [
      { key: "quote", label: "Quote", kind: "textarea" },
      { key: "attribution", label: "Attribution", kind: "text" },
    ],
    defaults: { quote: "", attribution: "" },
  },
  timeline: {
    label: "Timeline",
    description: "3D path with milestones; the camera flies along it",
    fields: [
      { key: "heading", label: "Heading", kind: "text" },
      { key: "milestones", label: "Milestones", kind: "list", hint: "One per line, in order" },
    ],
    defaults: { heading: "", milestones: [] },
  },
  process_steps: {
    label: "Process steps",
    description: "Numbered steps connected by animated lines",
    fields: [
      { key: "heading", label: "Heading", kind: "text" },
      { key: "steps", label: "Steps", kind: "list", hint: "One per line, in order" },
    ],
    defaults: { heading: "", steps: [] },
  },
  outro_cta: {
    label: "Outro / CTA",
    description: "Closing slide with a subscribe or follow prompt",
    fields: [
      { key: "headline", label: "Headline", kind: "text" },
      { key: "cta", label: "Call to action", kind: "text" },
    ],
    defaults: { headline: "Thanks for watching", cta: "Subscribe for more" },
  },
};

/** Props for a template switch: new defaults, keeping any values whose keys still apply. */
export function propsForTemplate(template: TemplateId, previous: SceneProps = {}): SceneProps {
  const next: SceneProps = { ...TEMPLATE_META[template].defaults };
  for (const key of Object.keys(next)) {
    if (previous[key] !== undefined) next[key] = previous[key];
  }
  return next;
}
