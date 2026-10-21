export interface FontAsset {
  id: string;
  familyKey: string;
  displayName: string;
  fileName: string;
  originalType: "ttf" | "otf";
  bytes: Uint8Array<ArrayBuffer>;
}
