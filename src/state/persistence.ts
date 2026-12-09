import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { restoreFonts } from "../data/fontApi";
import { useFonts } from "./fonts";
import { useTypography, DEFAULT_TYPOGRAPHY } from "./typography";
import { useDisplayText } from "./displayText";
import type { TypographySettings } from "../data/models";
import { usePreferences } from "./preferences";
import { SAMPLE_TEXTS } from "../data/sampleTexts";
import { useTheme } from "../core/theme/theme";
import * as browserStorage from "../data/browser/storage";

export interface SavedSettings { settings: TypographySettings; text: string; language?: string }
let queue = Promise.resolve();
let initialized: Promise<void> | undefined;
const savingErrors = new Map<string, string>();
const deleting = new Set<string>();

export async function deletePersistedFont(id: string) {
  deleting.add(id);
  await flushPersistence();
  try {
    if (isTauri()) await invoke("delete_font_record", { id });
    else await browserStorage.deleteFont(id);
    savingErrors.delete(id);
  } catch (error) {
    deleting.delete(id);
    persist();
    throw error;
  }
}

export function flushPersistence() { return queue; }
export function allowPersistence(id: string) { deleting.delete(id); }

function persist() {
  for (const font of useFonts.getState().assets) {
    if (deleting.has(font.id)) continue;
    const settings: SavedSettings = {
      settings: useTypography.getState().byFont[font.id] ?? DEFAULT_TYPOGRAPHY,
      text: useDisplayText.getState().byFont[font.id] ?? font.displayName,
      language: useDisplayText.getState().languageByFont[font.id] ?? "und",
    };
    queue = queue.then(async () => {
      if (deleting.has(font.id)) return;
      try {
        if (isTauri()) await invoke("save_settings", { id: font.id, settings });
        else await browserStorage.saveSettings(font.id, settings);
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
  useFonts.setState({ loading: true });
  try {
    const preferences = isTauri() ? await invoke<string | null>("load_preferences") : await browserStorage.loadPreferences();
    if (preferences) {
      const parsed: unknown = JSON.parse(preferences);
      if (typeof parsed !== "object" || parsed === null || !("sampleLanguage" in parsed) ||
          typeof parsed.sampleLanguage !== "string" || !SAMPLE_TEXTS.some((sample) => sample.language === parsed.sampleLanguage))
        throw new Error("Saved sample language is invalid.");
      usePreferences.getState().setSampleLanguage(parsed.sampleLanguage);
      if ("theme" in parsed && (parsed.theme === "dark" || parsed.theme === "light")) useTheme.getState().setTheme(parsed.theme);
    }
    const assets = await restoreFonts();
    for (const font of assets) {
      const saved = isTauri() ? await invoke<SavedSettings | null>("load_settings", { id: font.id })
        : await browserStorage.loadSettings(font.id);
      if (saved) {
        useTypography.getState().update(font.id, { ...DEFAULT_TYPOGRAPHY, ...saved.settings });
        useDisplayText.getState().setSample(font.id, saved.text, saved.language ?? "und");
      }
    }
    useFonts.setState({ assets, font: assets[0] ?? null });
    useTypography.subscribe(persist);
    useDisplayText.subscribe(persist);
    const savePreferences = () => {
      const value = JSON.stringify({ sampleLanguage: usePreferences.getState().sampleLanguage, theme: useTheme.getState().theme });
      queue = queue.then(async () => {
        try {
          if (isTauri()) await invoke("save_preferences", { value });
          else await browserStorage.savePreferences(value);
          savingErrors.delete("preferences");
        }
        catch (error) {
          const message = `Could not save app preferences: ${String(error)}`;
          savingErrors.set("preferences", message); useFonts.setState({ error: message });
        }
      });
    };
    usePreferences.subscribe(savePreferences);
    useTheme.subscribe(savePreferences);
    if (isTauri()) await getCurrentWindow().onCloseRequested(async (event) => {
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
