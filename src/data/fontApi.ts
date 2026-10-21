import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCore } from "./core";
import { contentHash, familyKey } from "../core/utils/hash";
import { registerFont } from "./fontRegistry";
import type { FontAsset } from "./models";

export async function runToolchainProbe(): Promise<string> {
  const core = await getCore();
  const native = await invoke<string>("toolchain_status");
  return `WASM: 2 + 3 = ${core.add(2, 3)} | ${native}`;
}

export async function pickFontFiles(): Promise<string[]> {
  if (!isTauri()) {
    throw new Error("The native file dialog is available in the desktop app. Run npm run tauri dev.");
  }
  return invoke<string[]>("pick_font_files");
}

export async function loadFiles(paths: string[]): Promise<FontAsset | null> {
  if (paths.length === 0) return null;
  if (paths.length > 1) throw new Error("Choose one font at a time for now. Multi-font loading arrives in scenario 5.");
  const path = paths[0];
  const bytes = new Uint8Array(await invoke<ArrayBuffer>("read_font_file", { path }));
  const core = await getCore();
  const kind = core.sniff(bytes);
  if (kind === core.FontType.Woff || kind === core.FontType.Woff2) {
    throw new Error("WOFF and WOFF2 loading arrives in scenario 3. Choose a .ttf or .otf font for now.");
  }
  if (kind === core.FontType.Collection) {
    throw new Error("TrueType collections are not supported. Choose a standalone .ttf or .otf font.");
  }
  if (kind !== core.FontType.TrueType && kind !== core.FontType.OpenType) {
    throw new Error("Unrecognized font format. Try a valid .ttf or .otf font file.");
  }
  const fileName = path.split(/[\\/]/).pop() || "font";
  const id = await contentHash(bytes);
  const asset: FontAsset = {
    id, familyKey: familyKey(fileName, id), fileName,
    displayName: fileName.replace(/\.[^.]+$/, ""),
    originalType: kind === core.FontType.TrueType ? "ttf" : "otf",
    bytes,
  };
  asset.familyKey = await registerFont(asset);
  return asset;
}
