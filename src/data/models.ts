export interface FontAsset {
  id: string;
  familyKey: string;
  displayName: string;
  fileName: string;
  originalType: "ttf" | "otf";
  bytes: Uint8Array<ArrayBuffer>;
}

export interface TypographySettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textAlign: "left" | "center" | "right" | "justify";
  foreground: string;
  background: string;
  boxTheme: "light" | "dark";
}
