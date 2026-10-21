import { useMemo, type CSSProperties } from "react";
import type { TypographySettings, FontMetadata } from "../../../../data/models";
import { guideLinePositions } from "./guideMath";
import { measureFont } from "./measureFont";
import { featureSettings, variationSettings } from "../../../../core/utils/typography";
import { borderStroke, shadowCss } from "./effects";

export const BOX_PADDING = 32;

interface DisplayScope extends CSSProperties {
  "--box-bg": string;
  "--box-fg": string;
}

export function displayTextStyle(familyKey: string, settings: TypographySettings, metadata?: FontMetadata): CSSProperties {
  return {
    fontFamily: `"${familyKey}"`,
    fontSize: `${settings.fontSize}px`,
    lineHeight: `${settings.fontSize * settings.lineHeight}px`,
    letterSpacing: `${settings.letterSpacing}px`,
    textAlign: settings.textAlign,
    color: "var(--box-fg)",
    padding: BOX_PADDING,
    fontWeight: 400,
    fontStyle: "normal",
    fontVariant: "normal",
    fontVariationSettings: variationSettings(settings, metadata),
    fontFeatureSettings: featureSettings(settings, metadata),
  };
}

export function useDisplayStyle(familyKey: string, settings: TypographySettings, metadata?: FontMetadata) {
  const measurements = useMemo(() => {
    try {
      const metrics = measureFont(familyKey, settings.fontSize, metadata, settings.variableAxisValues.wght);
      return { guides: guideLinePositions(metrics, settings.fontSize, settings.lineHeight, BOX_PADDING), error: null };
    } catch (error) {
      return { guides: null, error: `Guide lines are unavailable: ${String(error)}` };
    }
  }, [familyKey, settings.fontSize, settings.lineHeight, settings.variableAxisValues, metadata]);
  const scope: DisplayScope = { "--box-bg": settings.background, "--box-fg": settings.foreground };
  const textStyle = displayTextStyle(familyKey, settings, metadata);
  const strokeStyle: CSSProperties = { ...textStyle, color: "transparent", WebkitTextStroke: borderStroke(settings.border) };
  const shadowStyle: CSSProperties = { ...textStyle, color: "transparent", textShadow: shadowCss(settings.shadow),
    WebkitTextStroke: settings.border.enabled ? `${Math.min(12, Math.max(0, settings.border.thickness))}px transparent` : undefined };
  const inputStyle: CSSProperties = settings.border.enabled || settings.shadow.enabled ?
    { ...textStyle, color: "transparent", caretColor: settings.foreground } : textStyle;
  return { textStyle, strokeStyle, shadowStyle, inputStyle, scope, ...measurements };
}
