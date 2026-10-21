import { create } from "zustand";
import type { FontAsset } from "../data/models";
import { loadFiles, pickFontFiles } from "../data/fontApi";

interface FontState {
  font: FontAsset | null;
  assets: FontAsset[];
  selectFont: (id: string) => void;
  loading: boolean;
  error: string | null;
  openFont: () => Promise<boolean>;
  dismissError: () => void;
}

export const useFonts = create<FontState>((set, get) => ({
  font: null,
  assets: [],
  selectFont: (id) => {
    const font = get().assets.find((asset) => asset.id === id);
    if (!font) { set({ error: "That font is no longer in the library." }); return; }
    set({ font });
  },
  loading: false,
  error: null,
  dismissError: () => set({ error: null }),
  openFont: async () => {
    if (get().loading) return false;
    set({ loading: true, error: null });
    try {
      const loaded = await loadFiles(await pickFontFiles(), get().assets, (font) => {
        const assets = get().assets;
        set({ assets: assets.some((asset) => asset.id === font.id) ? assets : [...assets, font], font });
      });
      if (loaded.length) {
        const assets = [...get().assets];
        for (const font of loaded) if (!assets.some((asset) => asset.id === font.id)) assets.push(font);
        set({ font: loaded[loaded.length - 1], assets });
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
