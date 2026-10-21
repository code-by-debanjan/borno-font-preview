export interface FontAsset {
  id: string;
  familyKey: string;
  displayName: string;
  fileName: string;
  originalType: "ttf" | "otf" | "woff" | "woff2";
  bytes: Uint8Array<ArrayBuffer>;
  sfnt?: Uint8Array<ArrayBuffer>;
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
