import type { FontMetrics } from "./guideMath";

export function measureFont(familyKey: string, fontSize: number): FontMetrics {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("This webview cannot measure font metrics.");
  context.font = `${fontSize}px "${familyKey}"`;
  context.textBaseline = "alphabetic";
  const full = context.measureText("Hg");
  const cap = context.measureText("H");
  const x = context.measureText("x");
  const metrics: FontMetrics = {
    unitsPerEm: fontSize,
    ascender: full.fontBoundingBoxAscent ?? full.actualBoundingBoxAscent,
    descender: Math.abs(full.fontBoundingBoxDescent ?? full.actualBoundingBoxDescent),
    capHeight: cap.actualBoundingBoxAscent,
    xHeight: x.actualBoundingBoxAscent,
  };
  if (Object.values(metrics).some((value) => !Number.isFinite(value)) ||
      metrics.ascender <= 0 || metrics.capHeight <= 0 || metrics.xHeight <= 0) {
    throw new Error("This webview returned invalid font measurements.");
  }
  return metrics;
}
