import { afterEach, expect, it, vi } from "vitest";
import { measureFont } from "../../src/screens/tester/components/DisplayBox/measureFont";

afterEach(() => vi.unstubAllGlobals());

it("uses engine font bounding boxes and actual H/x ascents", () => {
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({
    measureText: (text: string) => ({
      fontBoundingBoxAscent: 45, fontBoundingBoxDescent: 12,
      actualBoundingBoxAscent: text === "H" ? 35 : 25,
    }),
  }) }) });
  expect(measureFont("font", 50)).toEqual({
    unitsPerEm: 50, ascender: 45, descender: 12, capHeight: 35, xHeight: 25,
  });
});

it("uses actual metrics on engines without font bounding boxes", () => {
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({
    measureText: () => ({ actualBoundingBoxAscent: 35, actualBoundingBoxDescent: 9 }),
  }) }) });
  expect(measureFont("font", 50)).toMatchObject({ ascender: 35, descender: 9 });
});

it("reports unavailable canvas and invalid metric values", () => {
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => null }) });
  expect(() => measureFont("font", 50)).toThrow("cannot measure");
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({
    measureText: () => ({ actualBoundingBoxAscent: Number.NaN, actualBoundingBoxDescent: 0 }),
  }) }) });
  expect(() => measureFont("font", 50)).toThrow("invalid font measurements");
});
