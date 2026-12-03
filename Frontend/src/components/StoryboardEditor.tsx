import { CheckCircle2, Loader2, Plus, Save } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { estimateTotalSeconds, formatDuration } from "../lib/duration";
import { errMsg } from "../lib/errors";
import { cleanStoryboard, newScene, validateStoryboard } from "../lib/storyboard";
import type { Job } from "../types/api";
import type { Scene, Storyboard } from "../types/storyboard";
import { ErrorBanner } from "./ErrorBanner";
import { SceneEditor } from "./SceneEditor";
import { SceneList } from "./SceneList";
import { ScenePreview } from "./ScenePreview";
import { ThemeControls } from "./ThemeControls";
import { VoiceSelect } from "./VoiceSelect";

interface Props {
  jobId: string;
  /** Called with the updated job after the user approves and the backend starts voice + render. */
  onApproved: (job: Job) => void;
}

export function StoryboardEditor({ jobId, onApproved }: Props) {
  const [sb, setSb] = useState<Storyboard | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<"save" | "approve" | null>(null);
  const [bulkVoice, setBulkVoice] = useState("af_heart");

  useEffect(() => {
    let alive = true;
    api
      .getStoryboard(jobId)
      .then((data) => {
        if (!alive) return;
        setSb(data);
        setSelectedId(data.scenes[0]?.id ?? null);
        setBulkVoice(data.scenes[0]?.voice ?? "af_heart");
      })
      .catch((e) => alive && setLoadError(errMsg(e)));
    return () => {
      alive = false;
    };
  }, [jobId]);

  const update = useCallback((fn: (prev: Storyboard) => Storyboard) => {
    setSb((prev) => (prev ? fn(prev) : prev));
    setDirty(true);
  }, []);

  const updateScene = useCallback(
    (id: number, patch: Partial<Scene>) =>
      update((prev) => ({
        ...prev,
        scenes: prev.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    [update],
  );

  const validation = useMemo(
    () => (sb ? validateStoryboard(sb) : { errors: [], warnings: [] }),
    [sb],
  );

  if (loadError) {
    return <ErrorBanner title="Couldn't load the storyboard" message={loadError} />;
  }
  if (!sb) {
    return (
      <div className="card flex items-center gap-3 text-sm text-zinc-400">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading storyboard…
      </div>
    );
  }

  const selectedIndex = sb.scenes.findIndex((s) => s.id === selectedId);
  const selected = selectedIndex >= 0 ? sb.scenes[selectedIndex] : null;
  const total = estimateTotalSeconds(sb.scenes);

  function addScene() {
    if (!sb) return;
    const scene = newScene(sb);
    update((prev) => ({ ...prev, scenes: [...prev.scenes, scene] }));
    setSelectedId(scene.id);
  }

  function duplicateScene(scene: Scene) {
    if (!sb) return;
    const nextId = sb.scenes.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const copy: Scene = { ...scene, id: nextId, props: structuredClone(scene.props) };
    update((prev) => {
      const idx = prev.scenes.findIndex((s) => s.id === scene.id);
      const scenes = [...prev.scenes];
      scenes.splice(idx + 1, 0, copy);
      return { ...prev, scenes };
    });
    setSelectedId(nextId);
  }

  function deleteScene(id: number) {
    if (!sb) return;
    const idx = sb.scenes.findIndex((s) => s.id === id);
    const remaining = sb.scenes.filter((s) => s.id !== id);
    update((prev) => ({ ...prev, scenes: remaining }));
    setSelectedId(remaining[Math.min(idx, remaining.length - 1)]?.id ?? null);
  }

  async function persist(): Promise<Storyboard | null> {
    if (!sb) return null;
    const cleaned = cleanStoryboard(sb);
    const saved = await api.saveStoryboard(jobId, cleaned);
    // The backend may return a normalised copy; fall back to what we sent.
    setSb(saved && Array.isArray(saved.scenes) ? saved : cleaned);
    setDirty(false);
    return cleaned;
  }

  async function handleSave() {
    setActionError(null);
    setBusy("save");
    try {
      await persist();
    } catch (e) {
      setActionError(errMsg(e));
    } finally {
      setBusy(null);
    }
  }

  async function handleApprove() {
    setActionError(null);
    setBusy("approve");
    try {
      await persist();
      onApproved(await api.approve(jobId));
    } catch (e) {
      setActionError(errMsg(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top bar */}
      <div className="card flex flex-wrap items-end gap-4">
        <div className="min-w-[16rem] flex-1">
          <label className="label" htmlFor="sb-title">
            Video title
          </label>
          <input
            id="sb-title"
            className="input"
            value={sb.title}
            onChange={(e) => update((prev) => ({ ...prev, title: e.target.value }))}
          />
        </div>
        <div className="text-sm">
          <span className="label">Estimated length</span>
          <span className="font-semibold">{formatDuration(total)}</span>
          <span className="ml-2 text-zinc-500">{sb.scenes.length} scenes</span>
        </div>
        <div className="w-52">
          <label className="label" htmlFor="bulk-voice">
            Voice for all scenes
          </label>
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <VoiceSelect id="bulk-voice" value={bulkVoice} onChange={setBulkVoice} />
            </div>
            <button
              type="button"
              className="btn-ghost shrink-0 px-3"
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  scenes: prev.scenes.map((s) => ({ ...s, voice: bulkVoice })),
                }))
              }
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        {/* Scene list */}
        <aside className="space-y-3">
          <SceneList
            scenes={sb.scenes}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onReorder={(scenes) => update((prev) => ({ ...prev, scenes }))}
          />
          <button type="button" className="btn-ghost w-full" onClick={addScene}>
            <Plus className="h-4 w-4" /> Add scene
          </button>
        </aside>

        {/* Preview + editor */}
        <section className="min-w-0 space-y-6">
          {selected ? (
            <>
              <ScenePreview scene={selected} theme={sb.theme} />
              <SceneEditor
                scene={selected}
                index={selectedIndex}
                canDelete={sb.scenes.length > 1}
                onChange={(patch) => updateScene(selected.id, patch)}
                onDuplicate={() => duplicateScene(selected)}
                onDelete={() => deleteScene(selected.id)}
              />
            </>
          ) : (
            <div className="card text-sm text-zinc-400">Add a scene to get started.</div>
          )}
          <ThemeControls
            theme={sb.theme}
            music={sb.music}
            onTheme={(theme) => update((prev) => ({ ...prev, theme }))}
            onMusic={(music) => update((prev) => ({ ...prev, music }))}
          />
        </section>
      </div>

      {/* Feedback + actions */}
      <div className="space-y-3">
        {validation.errors.length > 0 && (
          <ErrorBanner title="Fix before approving" message={validation.errors.join(" ")} />
        )}
        {validation.warnings.length > 0 && (
          <ErrorBanner tone="warning" title="Heads up" message={validation.warnings.join(" ")} />
        )}
        {actionError && <ErrorBanner message={actionError} />}

        <div className="sticky bottom-4 flex items-center justify-end gap-3 rounded-xl border border-zinc-800 bg-zinc-950/90 p-3 backdrop-blur">
          {dirty && <span className="mr-auto text-xs text-amber-300">Unsaved changes</span>}
          <button
            type="button"
            className="btn-ghost"
            onClick={() => void handleSave()}
            disabled={busy !== null}
          >
            {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save draft
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => void handleApprove()}
            disabled={busy !== null || validation.errors.length > 0}
          >
            {busy === "approve" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Approve &amp; render
          </button>
        </div>
      </div>
    </div>
  );
}
