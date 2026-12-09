import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCore } from "./core";
import { contentHash, familyKey } from "../core/utils/hash";
import { registerFont, unregisterFont } from "./fontRegistry";
import type { FontAsset, FontMetadata } from "./models";
import { pickBrowserFonts, readBrowserFont } from "./browser/picker";
import * as browserStorage from "./browser/storage";

export async function runToolchainProbe(): Promise<string> {
  const core = await getCore();
  const native = await invoke<string>("toolchain_status");
  return `WASM: 2 + 3 = ${core.add(2, 3)} | ${native}`;
}

export async function clearFontCache(): Promise<void> {
  if (!isTauri()) return browserStorage.clearCache();
  await invoke("clear_cache");
}

export async function pickFontFiles(): Promise<(string | File)[]> {
  if (!isTauri()) return pickBrowserFonts();
  return invoke<string[]>("pick_font_files");
}

async function loadFile(file: string | File, existing: FontAsset[]): Promise<FontAsset> {
  const bytes = typeof file === "string"
    ? new Uint8Array(await invoke<ArrayBuffer>("read_font_file", { path: file }))
    : await readBrowserFont(file);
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
  const fileName = typeof file === "string" ? pathFileName(file) : file.name;
  let sfnt = bytes;
  const compressed = kind === core.FontType.Woff || kind === core.FontType.Woff2;
  if (compressed) {
    const cached = isTauri() ? new Uint8Array(await invoke<ArrayBuffer>("cache_get", { hash: id }))
      : (await browserStorage.getCache(id)) ?? new Uint8Array();
    sfnt = cached.length ? cached : new Uint8Array(core.to_sfnt(bytes));
    if (!cached.length) {
      if (isTauri()) await invoke("cache_put", { hash: id, bytes: Array.from(sfnt) });
      else await browserStorage.putCache(id, sfnt);
    }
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
    if (isTauri()) await invoke("save_font_record", { record, bytes: Array.from(original) });
    else await browserStorage.saveFont(asset);
  } catch (error) {
    unregisterFont(asset.id);
    throw error;
  }
  return asset;
}

function pathFileName(path: string): string {
  return path.split(/[\\/]/).pop() || "font";
}

export async function loadFiles(paths: (string | File)[], existing: FontAsset[] = [], onLoaded?: (font: FontAsset) => void): Promise<FontAsset[]> {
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
  if (!isTauri()) {
    const records = await browserStorage.listFonts();
    const fonts: FontAsset[] = [];
    for (const asset of records) {
      if (await contentHash(asset.bytes) !== asset.id) throw new Error(`Stored font "${asset.fileName}" failed its content hash check.`);
      asset.familyKey = await registerFont(asset);
      fonts.push(asset);
    }
    return fonts;
  }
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
