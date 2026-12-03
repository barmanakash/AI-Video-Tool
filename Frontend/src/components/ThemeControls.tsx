import { DEFAULT_CUSTOM, FONT_OPTIONS } from "../lib/palettes";
import { PALETTES, type MusicConfig, type Palette, type Theme } from "../types/storyboard";

interface Props {
  theme: Theme;
  music: MusicConfig;
  onTheme: (theme: Theme) => void;
  onMusic: (music: MusicConfig) => void;
}

export function ThemeControls({ theme, music, onTheme, onMusic }: Props) {
  const custom = theme.custom_colors ?? DEFAULT_CUSTOM;

  return (
    <div className="card space-y-4">
      <h2 className="text-sm font-semibold">Theme &amp; music</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="theme-palette">
            Palette
          </label>
          <select
            id="theme-palette"
            className="input"
            value={theme.palette}
            onChange={(e) => onTheme({ ...theme, palette: e.target.value as Palette })}
          >
            {PALETTES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="theme-font">
            Font
          </label>
          <select
            id="theme-font"
            className="input"
            value={theme.font}
            onChange={(e) => onTheme({ ...theme, font: e.target.value })}
          >
            {!FONT_OPTIONS.includes(theme.font) && <option value={theme.font}>{theme.font}</option>}
            {FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      {theme.palette === "custom" && (
        <div className="grid grid-cols-3 gap-3">
          {(["bg", "primary", "accent"] as const).map((key) => (
            <div key={key}>
              <label className="label" htmlFor={`color-${key}`}>
                {key}
              </label>
              <input
                id={`color-${key}`}
                type="color"
                className="h-9 w-full cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 p-1"
                value={custom[key]}
                onChange={(e) =>
                  onTheme({ ...theme, custom_colors: { ...custom, [key]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="music-track">
            Background music <span className="normal-case text-zinc-500">file in /assets/music, optional</span>
          </label>
          <input
            id="music-track"
            className="input"
            placeholder="none"
            value={music.track ?? ""}
            onChange={(e) => onMusic({ ...music, track: e.target.value || null })}
          />
        </div>
        <div>
          <label className="label" htmlFor="music-volume">
            Music volume ({Math.round(music.volume * 100)}%)
          </label>
          <input
            id="music-volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={music.volume}
            onChange={(e) => onMusic({ ...music, volume: Number(e.target.value) })}
            className="w-full accent-violet-500"
          />
        </div>
      </div>
    </div>
  );
}
