export interface FontAsset {
  id: string;
  familyKey: string;
  displayName: string;
  fileName: string;
  originalType: "ttf" | "otf" | "woff" | "woff2";
  bytes: Uint8Array<ArrayBuffer>;
  sfnt?: Uint8Array<ArrayBuffer>;
  metadata?: FontMetadata;
}

export interface VariableAxis { tag: string; min: number; default: number; max: number }
export interface FontMetadata {
  familyName: string; subfamily: string; version: string | null;
  designer: string | null; manufacturer: string | null;
  unitsPerEm: number; glyphCount: number; isVariable: boolean; axes: VariableAxis[];
  supportedCodepoints: number[]; embeddingPermissionFlags: number;
  metrics: { ascender: number; descender: number; capHeight: number; xHeight: number };
  featureTags: string[]; italicAngle: number;
}

export interface TypographySettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textAlign: "left" | "center" | "right" | "justify";
  foreground: string;
  background: string;
  boxTheme: "light" | "dark";
  variableAxisValues: Record<string, number>;
  enabledFeatures: string[];
  disabledFeatures: string[];
  border: { enabled: boolean; color: string; thickness: number; opacity: number };
  shadow: { enabled: boolean; color: string; thickness: number; spread: number; density: number; angle: number };
}
