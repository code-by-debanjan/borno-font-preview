import { expect, it } from "vitest";
import { guideLinePositions } from "../../src/screens/tester/components/DisplayBox/guideMath";
import { displayTextStyle } from "../../src/screens/tester/components/DisplayBox/useDisplayStyle";
import { DEFAULT_TYPOGRAPHY } from "../../src/state/typography";

const metrics = { unitsPerEm: 1000, ascender: 800, descender: 200, capHeight: 700, xHeight: 500 };

it("positions all four guides using font scale and half-leading", () => {
  expect(guideLinePositions(metrics, 50, 1.2, 32)).toEqual({
    "cap height": 42, "x-height": 52, baseline: 77, descender: 87,
  });
});

it("repositions after size and line-height changes, including negative leading", () => {
  expect(guideLinePositions(metrics, 100, 1.2, 32)).toEqual({
    "cap height": 52, "x-height": 72, baseline: 122, descender: 142,
  });
  expect(guideLinePositions(metrics, 100, 0.8, 32)).toEqual({
    "cap height": 32, "x-height": 52, baseline: 102, descender: 122,
  });
});

it("supports actual measured pixel metrics with unitsPerEm equal to size", () => {
  expect(guideLinePositions({
    unitsPerEm: 50, ascender: 40, descender: 10, capHeight: 35, xHeight: 25,
  }, 50, 1.2, 32)).toEqual(guideLinePositions(metrics, 50, 1.2, 32));
});

it("maps every text style in one place without a generic font fallback", () => {
  expect(displayTextStyle("borno_test_hash", {
    ...DEFAULT_TYPOGRAPHY, fontSize: 80, lineHeight: 1.5, letterSpacing: 2, textAlign: "right",
  })).toMatchObject({
    fontFamily: '"borno_test_hash"', fontSize: "80px", lineHeight: "120px",
    letterSpacing: "2px", textAlign: "right", color: "var(--box-fg)", padding: 32,
  });
});
