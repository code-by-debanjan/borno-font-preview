import { create } from "zustand";
import type { FontAsset } from "../data/models";
import { loadFiles, pickFontFiles } from "../data/fontApi";
import { unregisterFont } from "../data/fontRegistry";

interface FontState {
  font: FontAsset | null;
  loading: boolean;
  error: string | null;
  openFont: () => Promise<boolean>;
  dismissError: () => void;
}

export const useFonts = create<FontState>((set, get) => ({
  font: null,
  loading: false,
  error: null,
  dismissError: () => set({ error: null }),
  openFont: async () => {
    if (get().loading) return false;
    set({ loading: true, error: null });
    try {
      const font = await loadFiles(await pickFontFiles());
      if (font) {
        const previous = get().font;
        set({ font });
        if (previous && previous.id !== font.id) unregisterFont(previous.id);
        return true;
      }
      return false;
    } catch (error) {
      set({ error: `Font loading failed: ${error instanceof Error ? error.message : String(error)}` });
      return false;
    } finally {
      set({ loading: false });
    }
  },
}));
