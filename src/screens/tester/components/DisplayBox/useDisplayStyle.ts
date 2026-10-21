import { useMemo, type CSSProperties } from "react";
import type { TypographySettings, FontMetadata } from "../../../../data/models";
import { guideLinePositions } from "./guideMath";
import { measureFont } from "./measureFont";

export const BOX_PADDING = 32;

interface DisplayScope extends CSSProperties {
  "--box-bg": string;
  "--box-fg": string;
}

export function displayTextStyle(familyKey: string, settings: TypographySettings): CSSProperties {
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
  };
}

export function useDisplayStyle(familyKey: string, settings: TypographySettings, metadata?: FontMetadata) {
  const measurements = useMemo(() => {
    try {
      const metrics = measureFont(familyKey, settings.fontSize, metadata);
      return { guides: guideLinePositions(metrics, settings.fontSize, settings.lineHeight, BOX_PADDING), error: null };
    } catch (error) {
      return { guides: null, error: `Guide lines are unavailable: ${String(error)}` };
    }
  }, [familyKey, settings.fontSize, settings.lineHeight, metadata]);
  const scope: DisplayScope = { "--box-bg": settings.background, "--box-fg": settings.foreground };
  return { textStyle: displayTextStyle(familyKey, settings), scope, ...measurements };
}
