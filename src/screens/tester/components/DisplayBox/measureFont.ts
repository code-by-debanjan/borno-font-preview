import type { FontMetrics } from "./guideMath";
import type { FontMetadata } from "../../../../data/models";

export function measureFont(familyKey: string, fontSize: number, metadata?: FontMetadata, weight = 400): FontMetrics {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("This webview cannot measure font metrics.");
  context.font = `${weight} ${fontSize}px "${familyKey}"`;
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
  if (metadata) {
    const scale = fontSize / metadata.unitsPerEm;
    for (const key of ["ascender", "descender", "capHeight", "xHeight"] as const) {
      const table = metadata.metrics[key] * scale;
      if (table > 0 && Math.abs(table - metrics[key]) <= 1) metrics[key] = table;
    }
  }
  if (Object.values(metrics).some((value) => !Number.isFinite(value)) ||
      metrics.ascender <= 0 || metrics.capHeight <= 0 || metrics.xHeight <= 0) {
    throw new Error("This webview returned invalid font measurements.");
  }
  return metrics;
}
