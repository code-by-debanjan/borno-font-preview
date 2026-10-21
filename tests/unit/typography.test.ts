import { beforeEach, expect, it } from "vitest";
import { BOX_COLORS, DEFAULT_TYPOGRAPHY, useTypography } from "../../src/state/typography";
import { useDisplayText } from "../../src/state/displayText";
import { useTheme } from "../../src/core/theme/theme";

beforeEach(() => {
  useTypography.setState({ byFont: {} });
  useDisplayText.setState({ byFont: {} });
  useTheme.getState().setTheme("dark");
});

it("keeps typography and text scoped by content identity", () => {
  useTypography.getState().update("a", { fontSize: 100 });
  useTypography.getState().update("b", { textAlign: "center" });
  useDisplayText.getState().setText("a", "");
  useDisplayText.getState().setText("b", "Different text");
  expect(useTypography.getState().byFont.a.fontSize).toBe(100);
  expect(useTypography.getState().byFont.b.fontSize).toBe(DEFAULT_TYPOGRAPHY.fontSize);
  expect(useDisplayText.getState().byFont.a).toBe("");
});

it("changes box presets without changing chrome, and vice versa", () => {
  useTypography.getState().setBoxTheme("a", "light");
  expect(useTheme.getState().theme).toBe("dark");
  expect(useTypography.getState().byFont.a).toMatchObject({ boxTheme: "light", ...BOX_COLORS.light });
  useTypography.getState().update("a", { foreground: "#123456", background: "#fedcba" });
  useTheme.getState().toggleTheme();
  expect(useTypography.getState().byFont.a).toMatchObject({ foreground: "#123456", background: "#fedcba" });
  useTypography.getState().setBoxTheme("a", "dark");
  expect(useTypography.getState().byFont.a).toMatchObject(BOX_COLORS.dark);
});
