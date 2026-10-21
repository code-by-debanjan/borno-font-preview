import { expect, it } from "vitest";
import { missingCodepoints, textDirection } from "../../src/core/utils/bidi";

it("uses the first strong letter rather than locale, numbers or punctuation", () => {
  for (const text of ["مرحبا", "123 שלום", "  (العربية) Latin"]) expect(textDirection(text)).toBe("rtl");
  for (const text of ["Latin العربية", "বাংলা", "हिन्दी", "中文", "", "123"]) expect(textDirection(text)).toBe("ltr");
});

it("counts unique missing codepoints, handles supplementary text, and ignores controls", () => {
  expect(missingCodepoints("A😀😀ب \n\t\u200d\ufe0f", new Set([65]))).toEqual([0x628, 0x1f600]);
  expect(missingCodepoints("A A", new Set([65]))).toEqual([]);
});
