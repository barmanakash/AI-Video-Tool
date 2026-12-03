import { Copy, Trash2 } from "lucide-react";
import { estimateSceneSeconds, wordCount } from "../lib/duration";
import { propsForTemplate, TEMPLATE_META } from "../lib/templates";
import {
  CAMERAS,
  TEMPLATE_IDS,
  TRANSITIONS,
  type Scene,
  type TemplateId,
} from "../types/storyboard";
import { PropsEditor } from "./PropsEditor";
import { VoicePreviewButton } from "./VoicePreviewButton";
import { VoiceSelect } from "./VoiceSelect";

interface Props {
  scene: Scene;
  index: number;
  canDelete: boolean;
  onChange: (patch: Partial<Scene>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const pretty = (s: string) => s.replace(/_/g, " ");

export function SceneEditor({ scene, index, canDelete, onChange, onDuplicate, onDelete }: Props) {
  const words = wordCount(scene.narration);
  const seconds = estimateSceneSeconds(scene.narration, scene.speed);

  return (
    <div className="card space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Scene {index + 1}</h2>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost px-3" onClick={onDuplicate} title="Duplicate scene">
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="btn-danger px-3"
            onClick={onDelete}
            disabled={!canDelete}
            title="Delete scene"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="scene-template">
          Template
        </label>
        <select
          id="scene-template"
          className="input"
          value={scene.template}
          onChange={(e) => {
            const template = e.target.value as TemplateId;
            onChange({ template, props: propsForTemplate(template, scene.props) });
          }}
        >
          {TEMPLATE_IDS.map((t) => (
            <option key={t} value={t}>
              {TEMPLATE_META[t].label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-zinc-500">{TEMPLATE_META[scene.template].description}</p>
      </div>

      <div>
        <label className="label" htmlFor="scene-narration">
          Narration
          <span className="ml-2 normal-case text-zinc-500">
            {words} words · ~{seconds.toFixed(1)}s
          </span>
        </label>
        <textarea
          id="scene-narration"
          rows={4}
          className="input resize-y"
          value={scene.narration}
          onChange={(e) => onChange({ narration: e.target.value })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="scene-voice">
            Voice
          </label>
          <VoiceSelect id="scene-voice" value={scene.voice} onChange={(voice) => onChange({ voice })} />
        </div>
        <div>
          <label className="label" htmlFor="scene-speed">
            Speed ({scene.speed.toFixed(2)}x)
          </label>
          <input
            id="scene-speed"
            type="range"
            min={0.8}
            max={1.2}
            step={0.05}
            value={scene.speed}
            onChange={(e) => onChange({ speed: Number(e.target.value) })}
            className="w-full accent-violet-500"
          />
        </div>
      </div>

      <VoicePreviewButton text={scene.narration} voice={scene.voice} speed={scene.speed} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="scene-camera">
            Camera
          </label>
          <select
            id="scene-camera"
            className="input"
            value={scene.camera}
            onChange={(e) => onChange({ camera: e.target.value as Scene["camera"] })}
          >
            {CAMERAS.map((c) => (
              <option key={c} value={c}>
                {pretty(c)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="scene-transition">
            Transition
          </label>
          <select
            id="scene-transition"
            className="input"
            value={scene.transition}
            onChange={(e) => onChange({ transition: e.target.value as Scene["transition"] })}
          >
            {TRANSITIONS.map((t) => (
              <option key={t} value={t}>
                {pretty(t)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="border-t border-zinc-800 pt-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">
          Template content
        </h3>
        <PropsEditor
          template={scene.template}
          props={scene.props}
          onChange={(props) => onChange({ props })}
        />
      </div>
    </div>
  );
}
