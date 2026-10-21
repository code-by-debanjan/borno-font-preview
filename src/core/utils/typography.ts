import type { FontMetadata, TypographySettings } from "../../data/models";

export function variationSettings(settings: TypographySettings, metadata?: FontMetadata): string {
  return metadata?.axes.map((axis) => {
    const value = settings.variableAxisValues[axis.tag] ?? axis.default;
    return `"${axis.tag}" ${Math.min(axis.max, Math.max(axis.min, value))}`;
  }).join(", ") || "normal";
}

export function featureSettings(settings: TypographySettings, metadata?: FontMetadata): string {
  return metadata?.featureTags.filter((tag) => settings.enabledFeatures.includes(tag) || settings.disabledFeatures.includes(tag))
    .map((tag) => `"${tag}" ${settings.enabledFeatures.includes(tag) ? 1 : 0}`)
    .join(", ") || "normal";
}

export const FEATURE_LABELS: Record<string, string> = {
  liga: "Standard ligatures", dlig: "Discretionary ligatures", clig: "Contextual ligatures",
  calt: "Contextual alternates", kern: "Kerning", smcp: "Small capitals",
  c2sc: "Capitals to small capitals", tnum: "Tabular figures", onum: "Oldstyle figures",
  lnum: "Lining figures", zero: "Slashed zero", frac: "Fractions",
};
