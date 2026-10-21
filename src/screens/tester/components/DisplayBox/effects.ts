import type { TypographySettings } from "../../../../data/models";

export function alphaColor(hex: string, opacity: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error("Effect colour must be a six-digit hex value.");
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${value >> 16}, ${(value >> 8) & 255}, ${value & 255}, ${Math.min(1, Math.max(0, opacity))})`;
}

export function borderStroke(border: TypographySettings["border"]): string {
  return `${Math.min(12, Math.max(0, border.thickness))}px ${alphaColor(border.color, border.opacity)}`;
}
