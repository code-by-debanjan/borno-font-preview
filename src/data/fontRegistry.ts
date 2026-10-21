import type { FontAsset } from "./models";

const registry = new Map<string, FontFace>();

export async function registerFont(asset: FontAsset): Promise<string> {
  const existing = registry.get(asset.id);
  if (existing) return existing.family;
  const face = new FontFace(asset.familyKey, asset.bytes.buffer);
  try {
    await face.load();
  } catch (error) {
    throw new Error(`Could not load "${asset.fileName}". The font may be damaged or unsupported. ${String(error)}`);
  }
  document.fonts.add(face);
  registry.set(asset.id, face);
  return face.family;
}

export function unregisterFont(id: string): void {
  const face = registry.get(id);
  if (face) {
    document.fonts.delete(face);
    registry.delete(id);
  }
}
