import { expect, it } from "vitest";
import { SAMPLE_TEXTS, GLYPH_GRID } from "../../src/data/sampleTexts";

it("includes every appendix language with valid samples", () => {
  expect(SAMPLE_TEXTS.map((sample) => sample.language)).toEqual(["en", "es", "bn", "hi", "zh-Hans", "ar", "ja", "ru", "el", "ta"]);
  for (const sample of SAMPLE_TEXTS) {
    expect(sample.text.length).toBeGreaterThan(10);
    expect(new Intl.Locale(sample.language).baseName).toBe(sample.language);
  }
  expect(GLYPH_GRID).toContain("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  expect(GLYPH_GRID).toContain("0123456789");
});
