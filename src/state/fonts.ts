import { create } from "zustand";
import type { FontAsset } from "../data/models";
import { loadFiles, pickFontFiles } from "../data/fontApi";
import { unregisterFont } from "../data/fontRegistry";
import { deletePersistedFont, allowPersistence } from "./persistence";
import { useTypography } from "./typography";
import { useDisplayText } from "./displayText";

export function selectionAfterDelete(assets: FontAsset[], activeId: string | undefined, removedId: string) {
  const index = assets.findIndex((font) => font.id === removedId);
  const remaining = assets.filter((font) => font.id !== removedId);
  return activeId === removedId ? remaining[Math.min(index, remaining.length - 1)] ?? null :
    remaining.find((font) => font.id === activeId) ?? null;
}

interface FontState {
  font: FontAsset | null;
  assets: FontAsset[];
  selectFont: (id: string) => void;
  removeFont: (id: string) => Promise<void>;
  removing: string | null;
  loading: boolean;
  error: string | null;
  openFont: () => Promise<boolean>;
  dismissError: () => void;
}

export const useFonts = create<FontState>((set, get) => ({
  font: null,
  assets: [],
  removing: null,
  removeFont: async (id) => {
    if (get().removing || get().loading) return;
    set({ removing: id, error: null });
    try {
      await deletePersistedFont(id);
      const { assets, font } = get();
      set({ assets: assets.filter((asset) => asset.id !== id),
        font: selectionAfterDelete(assets, font?.id, id) });
      unregisterFont(id);
      const typography = { ...useTypography.getState().byFont };
      const text = { ...useDisplayText.getState().byFont };
      const languages = { ...useDisplayText.getState().languageByFont };
      delete typography[id]; delete text[id];
      delete languages[id];
      useTypography.setState({ byFont: typography });
      useDisplayText.setState({ byFont: text, languageByFont: languages });
    } catch (error) {
      set({ error: `Could not delete font: ${String(error)}` });
    } finally { set({ removing: null }); }
  },
  selectFont: (id) => {
    const font = get().assets.find((asset) => asset.id === id);
    if (!font) { set({ error: "That font is no longer in the library." }); return; }
    set({ font });
  },
  loading: false,
  error: null,
  dismissError: () => set({ error: null }),
  openFont: async () => {
    if (get().loading || get().removing) return false;
    set({ loading: true, error: null });
    try {
      const loaded = await loadFiles(await pickFontFiles(), get().assets, (font) => {
        allowPersistence(font.id);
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
