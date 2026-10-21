import { create } from "zustand";
import type { TypographySettings } from "../data/models";

export const BOX_COLORS = {
  dark: { foreground: "#edece7", background: "#0e0f12" },
  light: { foreground: "#201f1c", background: "#fbfaf7" },
} as const;

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  fontSize: 56, lineHeight: 1.2, letterSpacing: 0, textAlign: "left",
  ...BOX_COLORS.dark, boxTheme: "dark",
  variableAxisValues: {},
  enabledFeatures: ["ccmp", "locl", "rlig", "liga", "clig", "calt", "kern", "mark", "mkmk", "curs"],
  disabledFeatures: [],
  border: { enabled: false, color: "#c1443b", thickness: 2, opacity: 1 },
  shadow: { enabled: false, color: "#000000", thickness: 8, spread: 6, density: 0.5, angle: 45 },
};

interface TypographyState {
  byFont: Record<string, TypographySettings>;
  update: (id: string, patch: Partial<TypographySettings>) => void;
  setBoxTheme: (id: string, theme: "light" | "dark") => void;
}

export const useTypography = create<TypographyState>((set, get) => ({
  byFont: {},
  update: (id, patch) => set((state) => ({
    byFont: { ...state.byFont, [id]: {
      ...(state.byFont[id] ?? DEFAULT_TYPOGRAPHY), ...patch,
      border: { ...DEFAULT_TYPOGRAPHY.border, ...state.byFont[id]?.border, ...patch.border },
      shadow: { ...DEFAULT_TYPOGRAPHY.shadow, ...state.byFont[id]?.shadow, ...patch.shadow },
    } },
  })),
  setBoxTheme: (id, boxTheme) => get().update(id, { boxTheme, ...BOX_COLORS[boxTheme] }),
}));
