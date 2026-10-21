import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCore } from "./core";
import { contentHash, familyKey } from "../core/utils/hash";
import { registerFont, unregisterFont } from "./fontRegistry";
import type { FontAsset, FontMetadata } from "./models";

export async function runToolchainProbe(): Promise<string> {
  const core = await getCore();
  const native = await invoke<string>("toolchain_status");
  return `WASM: 2 + 3 = ${core.add(2, 3)} | ${native}`;
}

export async function clearFontCache(): Promise<void> {
  if (!isTauri()) throw new Error("Cache clearing is available in the desktop app.");
  await invoke("clear_cache");
}

export async function pickFontFiles(): Promise<string[]> {
  if (!isTauri()) {
    throw new Error("The native file dialog is available in the desktop app. Run npm run tauri dev.");
  }
  return invoke<string[]>("pick_font_files");
}

async function loadFile(path: string, existing: FontAsset[]): Promise<FontAsset> {
  const bytes = new Uint8Array(await invoke<ArrayBuffer>("read_font_file", { path }));
  const id = await contentHash(bytes);
  const reused = existing.find((font) => font.id === id);
  if (reused) return reused;
  const core = await getCore();
  const kind = core.sniff(bytes);
  if (kind === core.FontType.Collection) {
    throw new Error("TrueType collections are not supported. Choose a standalone .ttf or .otf font.");
  }
  if (kind === core.FontType.Unknown) {
    throw new Error("Unrecognized font format. Try a valid .ttf, .otf, .woff or .woff2 font file.");
  }
  const fileName = path.split(/[\\/]/).pop() || "font";
  let sfnt = bytes;
  const compressed = kind === core.FontType.Woff || kind === core.FontType.Woff2;
  if (compressed) {
    const cached = new Uint8Array(await invoke<ArrayBuffer>("cache_get", { hash: id }));
    sfnt = cached.length ? cached : new Uint8Array(core.to_sfnt(bytes));
    if (!cached.length) await invoke("cache_put", { hash: id, bytes: Array.from(sfnt) });
  }
  const asset: FontAsset = {
    id, familyKey: familyKey(fileName, id), fileName,
    displayName: fileName.replace(/\.[^.]+$/, ""),
    originalType: kind === core.FontType.TrueType ? "ttf" : kind === core.FontType.OpenType ? "otf" :
      kind === core.FontType.Woff ? "woff" : "woff2",
    bytes, sfnt,
  };
  const metadata: FontMetadata = JSON.parse(core.parse_font(sfnt));
  asset.metadata = metadata;
  asset.displayName = metadata.familyName || asset.displayName;
  asset.familyKey = await registerFont(asset);
  try {
    const { bytes: original, sfnt: _sfnt, ...record } = asset;
    await invoke("save_font_record", { record, bytes: Array.from(original) });
  } catch (error) {
    unregisterFont(asset.id);
    throw error;
  }
  return asset;
}

export async function loadFiles(paths: string[], existing: FontAsset[] = [], onLoaded?: (font: FontAsset) => void): Promise<FontAsset[]> {
  const result: FontAsset[] = [];
  try {
    for (const path of paths) {
      const font = await loadFile(path, [...existing, ...result]);
      result.push(font);
      onLoaded?.(font);
    }
    return result;
  } catch (error) {
    throw new Error(`${String(error)}${result.length ? ` (${result.length} preceding fonts were loaded and saved.)` : ""}`);
  }
}

export async function restoreFonts(): Promise<FontAsset[]> {
  if (!isTauri()) return [];
  const records = await invoke<Omit<FontAsset, "bytes" | "sfnt">[]>("list_font_records");
  const fonts: FontAsset[] = [];
  for (const record of records) {
    const bytes = new Uint8Array(await invoke<ArrayBuffer>("read_stored_font", { id: record.id }));
    if (await contentHash(bytes) !== record.id) throw new Error(`Stored font "${record.fileName}" failed its content hash check.`);
    const asset = { ...record, bytes };
    asset.familyKey = await registerFont(asset);
    fonts.push(asset);
  }
  return fonts;
}
