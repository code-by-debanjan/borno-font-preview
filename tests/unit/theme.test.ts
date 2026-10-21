import { afterEach, describe, expect, it } from "vitest";
import { initialTheme, useTheme } from "../../src/core/theme/theme";

afterEach(() => useTheme.getState().setTheme("dark"));

describe("app theme", () => {
  it("defaults to dark and respects an explicit light OS preference", () => {
    expect(initialTheme(false)).toBe("dark");
    expect(initialTheme(true)).toBe("light");
  });
  it("sets and toggles the chrome theme", () => {
    useTheme.getState().setTheme("light");
    expect(useTheme.getState().theme).toBe("light");
    useTheme.getState().toggleTheme();
    expect(useTheme.getState().theme).toBe("dark");
    useTheme.getState().toggleTheme();
    expect(useTheme.getState().theme).toBe("light");
  });
});
