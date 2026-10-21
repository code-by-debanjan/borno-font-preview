import { expect, it } from "vitest";
import { featureSettings, variationSettings } from "../../src/core/utils/typography";
import { DEFAULT_TYPOGRAPHY } from "../../src/state/typography";
import type { FontMetadata } from "../../src/data/models";

const metadata: FontMetadata = {
  familyName: "Test", subfamily: "Regular", version: null, designer: null, manufacturer: null,
  unitsPerEm: 1000, glyphCount: 100, isVariable: true,
  axes: [{ tag: "wght", min: 100, default: 400, max: 900 }], supportedCodepoints: [],
  embeddingPermissionFlags: 0, metrics: { ascender: 800, descender: 200, capHeight: 700, xHeight: 500 },
  featureTags: ["liga", "smcp"], italicAngle: 0,
};
it("outputs only parsed axes and features, with bounded values", () => {
  expect(variationSettings(DEFAULT_TYPOGRAPHY, metadata)).toBe('"wght" 400');
  expect(variationSettings({ ...DEFAULT_TYPOGRAPHY, variableAxisValues: { wght: 2000, fake: 1 } }, metadata)).toBe('"wght" 900');
  expect(featureSettings(DEFAULT_TYPOGRAPHY, metadata)).toBe('"liga" 1');
  expect(featureSettings({ ...DEFAULT_TYPOGRAPHY, enabledFeatures: ["smcp"], disabledFeatures: ["liga"] }, metadata)).toBe('"liga" 0, "smcp" 1');
  expect(variationSettings(DEFAULT_TYPOGRAPHY)).toBe("normal");
});
