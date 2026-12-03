import { toList } from "../lib/storyboard";
import { TEMPLATE_META } from "../lib/templates";
import type { SceneProps, TemplateId } from "../types/storyboard";

interface Props {
  template: TemplateId;
  props: SceneProps;
  onChange: (next: SceneProps) => void;
}

/** Renders a form for the selected template's props, driven by TEMPLATE_META. */
export function PropsEditor({ template, props, onChange }: Props) {
  const meta = TEMPLATE_META[template];
  const set = (key: string, value: unknown) => onChange({ ...props, [key]: value });

  return (
    <div className="space-y-4">
      {meta.fields.map((f) => {
        const id = `prop-${template}-${f.key}`;
        const value = props[f.key];
        return (
          <div key={f.key}>
            <label className="label" htmlFor={id}>
              {f.label}
              {f.hint && <span className="ml-2 normal-case text-zinc-500">{f.hint}</span>}
            </label>
            {f.kind === "text" && (
              <input
                id={id}
                className="input"
                value={typeof value === "string" ? value : ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
            {f.kind === "textarea" && (
              <textarea
                id={id}
                rows={3}
                className="input resize-y"
                value={typeof value === "string" ? value : ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
            {f.kind === "number" && (
              <input
                id={id}
                type="number"
                className="input"
                value={typeof value === "number" ? value : ""}
                onChange={(e) => set(f.key, e.target.value === "" ? undefined : Number(e.target.value))}
              />
            )}
            {f.kind === "list" && (
              <textarea
                id={id}
                rows={4}
                className="input resize-y"
                value={toList(value).join("\n")}
                onChange={(e) => set(f.key, e.target.value.split("\n"))}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
