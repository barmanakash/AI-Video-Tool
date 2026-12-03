import { resolvePalette } from "../lib/palettes";
import { sceneHeadline } from "../lib/storyboard";
import { TEMPLATE_META } from "../lib/templates";
import type { Scene, Theme } from "../types/storyboard";

interface Props {
  scene: Scene;
  theme: Theme;
}

/**
 * Lightweight 2D stand-in for the scene preview (palette, font, headline, caption).
 *
 * TODO(M7): replace the body of this component with the Remotion <Player> once the
 * /remotion project and its compositions exist. The props contract (scene + theme)
 * is already what the Remotion templates will receive, so callers won't change.
 */
export function ScenePreview({ scene, theme }: Props) {
  const c = resolvePalette(theme);
  const headline = sceneHeadline(scene);
  const font = `"${theme.font}", ui-sans-serif, system-ui, sans-serif`;

  return (
    <div>
      <div
        className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-zinc-800"
        style={{
          background: `radial-gradient(circle at 25% 20%, ${c.primary}55, transparent 55%), radial-gradient(circle at 80% 85%, ${c.accent}44, transparent 50%), ${c.bg}`,
          color: c.text,
          fontFamily: font,
        }}
      >
        <span
          className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide"
          style={{ background: `${c.primary}33`, color: c.text }}
        >
          {TEMPLATE_META[scene.template].label}
        </span>
        <p className="line-clamp-4 max-w-[80%] text-center text-2xl font-bold leading-tight">
          {headline || "Your scene appears here"}
        </p>
        <p className="absolute inset-x-6 bottom-4 line-clamp-2 text-center text-xs opacity-80">
          {scene.narration}
        </p>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        2D preview. The live 3D preview (Remotion Player) is added once the renderer exists.
      </p>
    </div>
  );
}
