import type { CustomColors, Palette, Theme } from "../types/storyboard";

export interface PaletteColors extends CustomColors {
  text: string;
}

export const PALETTE_COLORS: Record<Exclude<Palette, "custom">, PaletteColors> = {
  neon: { bg: "#0b0820", primary: "#a855f7", accent: "#22d3ee", text: "#f5f3ff" },
  sunset: { bg: "#1f0a14", primary: "#fb7185", accent: "#fbbf24", text: "#fff7ed" },
  ocean: { bg: "#041c2c", primary: "#38bdf8", accent: "#2dd4bf", text: "#f0f9ff" },
  mono: { bg: "#0a0a0a", primary: "#e5e5e5", accent: "#737373", text: "#fafafa" },
};

export const DEFAULT_CUSTOM: CustomColors = {
  bg: "#101018",
  primary: "#7c3aed",
  accent: "#10b981",
};

export function resolvePalette(theme: Theme): PaletteColors {
  if (theme.palette === "custom") {
    const c = theme.custom_colors ?? DEFAULT_CUSTOM;
    return { ...c, text: "#f8fafc" };
  }
  return PALETTE_COLORS[theme.palette];
}

export const FONT_OPTIONS = ["Inter", "Poppins", "Space Grotesk", "Montserrat", "Roboto Mono"];
