import { expect, it } from "vitest";
import { borderStroke, shadowCss } from "../../src/screens/tester/components/DisplayBox/effects";
import { DEFAULT_TYPOGRAPHY, useTypography } from "../../src/state/typography";

it("bounds stroke width and alpha independently of fill", () => {
  expect(borderStroke({ enabled: true, thickness: 20, color: "#123456", opacity: 0.5 })).toBe("12px rgba(18, 52, 86, 0.5)");
  expect(borderStroke({ enabled: true, thickness: -1, color: "#ffffff", opacity: -2 })).toBe("0px rgba(255, 255, 255, 0)");
  expect(borderStroke({ enabled: false, thickness: 0, color: "#000000", opacity: 2 })).toBe("0px rgba(0, 0, 0, 1)");
});

it("uses bounded clockwise shadow offsets and independent alpha", () => {
  const settings = { ...DEFAULT_TYPOGRAPHY.shadow, spread: 10, thickness: 4, color: "#123456", density: 0.25 };
  for (const [angle, offset] of [[0, "10px 0px"], [90, "0px 10px"], [180, "-10px 0px"], [270, "0px -10px"], [360, "10px 0px"]] as const) {
    expect(shadowCss({ ...settings, angle })).toBe(`${offset} 4px rgba(18, 52, 86, 0.25)`);
  }
  expect(shadowCss({ ...settings, spread: 100, thickness: 99, density: 5, angle: -10 }))
    .toBe("40px 0px 40px rgba(18, 52, 86, 1)");
});

it("restores partial nested settings with defaults without mutating other fonts", () => {
  useTypography.setState({ byFont: {} });
  useTypography.getState().update("a", { border: { ...DEFAULT_TYPOGRAPHY.border, enabled: true } });
  useTypography.getState().update("b", { fontSize: 80 });
  expect(useTypography.getState().byFont.a.border.enabled).toBe(true);
  expect(useTypography.getState().byFont.b.border).toEqual(DEFAULT_TYPOGRAPHY.border);
  expect(DEFAULT_TYPOGRAPHY.border.enabled).toBe(false);
});
