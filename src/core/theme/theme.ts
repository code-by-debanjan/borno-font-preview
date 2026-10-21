import { create } from "zustand";

export type Theme = "dark" | "light";

export function initialTheme(prefersLight: boolean): Theme {
  return prefersLight ? "light" : "dark";
}

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const useTheme = create<ThemeState>((set) => ({
  theme: initialTheme(
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches,
  ),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
}));
