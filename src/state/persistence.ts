import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { restoreFonts } from "../data/fontApi";
import { useFonts } from "./fonts";
import { useTypography, DEFAULT_TYPOGRAPHY } from "./typography";
import { useDisplayText } from "./displayText";
import type { TypographySettings } from "../data/models";

export interface SavedSettings { settings: TypographySettings; text: string; language?: string }
let queue = Promise.resolve();
let initialized: Promise<void> | undefined;
const savingErrors = new Map<string, string>();

export function flushPersistence() { return queue; }

function persist() {
  for (const font of useFonts.getState().assets) {
    const settings: SavedSettings = {
      settings: useTypography.getState().byFont[font.id] ?? DEFAULT_TYPOGRAPHY,
      text: useDisplayText.getState().byFont[font.id] ?? font.displayName,
    };
    queue = queue.then(async () => {
      try {
        await invoke("save_settings", { id: font.id, settings });
        savingErrors.delete(font.id);
      } catch (error) {
        const message = `Could not persist font settings: ${String(error)}. Change a setting to retry before closing.`;
        savingErrors.set(font.id, message);
        useFonts.setState({ error: message });
      }
    });
  }
}

export function initializeLibrary(): Promise<void> {
  initialized ??= initialize();
  return initialized;
}

async function initialize() {
  if (!isTauri()) return;
  useFonts.setState({ loading: true });
  try {
    const assets = await restoreFonts();
    for (const font of assets) {
      const saved = await invoke<SavedSettings | null>("load_settings", { id: font.id });
      if (saved) {
        useTypography.getState().update(font.id, { ...DEFAULT_TYPOGRAPHY, ...saved.settings });
        useDisplayText.getState().setText(font.id, saved.text);
      }
    }
    useFonts.setState({ assets, font: assets[0] ?? null });
    useTypography.subscribe(persist);
    useDisplayText.subscribe(persist);
    await getCurrentWindow().onCloseRequested(async (event) => {
      event.preventDefault();
      await flushPersistence();
      if (savingErrors.size) { useFonts.setState({ error: [...savingErrors.values()].join(" ") }); return; }
      try { await getCurrentWindow().destroy(); }
      catch (error) { useFonts.setState({ error: `Could not close the app: ${String(error)}` }); }
    });
  } catch (error) {
    useFonts.setState({ error: `Could not restore your library: ${String(error)}` });
  } finally {
    useFonts.setState({ loading: false });
  }
}
