export interface FontMetrics {
  unitsPerEm: number;
  ascender: number;
  descender: number;
  capHeight: number;
  xHeight: number;
}

export function guideLinePositions(metrics: FontMetrics, fontSize: number, lineHeight: number, lineTop: number) {
  const scale = fontSize / metrics.unitsPerEm;
  const contentHeight = (metrics.ascender + metrics.descender) * scale;
  const halfLeading = (fontSize * lineHeight - contentHeight) / 2;
  const baseline = lineTop + halfLeading + metrics.ascender * scale;
  return {
    "cap height": baseline - metrics.capHeight * scale,
    "x-height": baseline - metrics.xHeight * scale,
    baseline,
    descender: baseline + metrics.descender * scale,
  };
}

export type GuidePositions = ReturnType<typeof guideLinePositions>;
