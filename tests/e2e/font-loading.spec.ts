import { expect, test } from "@playwright/test";
import { loadFont, mockPicker } from "./font-helpers";

for (const file of ["NotoSans.ttf", "SourceSerif4-Regular.otf", "noto-sans-latin-400-normal.woff", "noto-sans-latin-400-normal.woff2"]) {
  test(`native pipeline registers and renders ${file}`, async ({ page }) => {
    await mockPicker(page, file);
    await loadFont(page);
    const preview = page.getByRole("textbox", { name: "Display text" });
    await expect(preview).toBeVisible();
    const family = await preview.evaluate((node) => getComputedStyle(node).fontFamily.replaceAll('"', ""));
    expect(family).toMatch(/^borno_.+_[a-f0-9]{64}$/);
    expect(await page.evaluate((family) => [...document.fonts].some(
      (face) => face.family === family && face.status === "loaded",
    ), family)).toBe(true);
    await expect(page.getByRole("alert")).toHaveCount(0);
  });
}

test("sniffs bytes instead of trusting the extension", async ({ page }) => {
  await mockPicker(page, "SourceSerif4-Regular.otf", "misleading.woff2");
  await loadFont(page);
  await expect(page.getByRole("textbox", { name: "Display text" })).toHaveValue("Source Serif 4");
});

for (const [name, bytes, error] of [
  ["garbage", [1, 2, 3, 4], "Unrecognized font format"],
  ["WOFF", [119, 79, 70, 70], "truncated WOFF header"],
  ["WOFF2", [119, 79, 70, 50], "truncated WOFF header"],
  ["collection", [116, 116, 99, 102], "TrueType collections are not supported"],
  ["damaged TTF", [0, 1, 0, 0], "invalid SFNT header"],
] as const) {
  test(`shows a user-facing error for ${name}`, async ({ page }) => {
    await mockPicker(page, [...bytes]);
    await loadFont(page);
    await expect(page.getByRole("alert")).toContainText(error);
    await expect(page.getByRole("textbox", { name: "Display text" })).toHaveCount(0);
  });
}

test("browser-only use explains the native requirement", async ({ page }) => {
  await loadFont(page);
  await expect(page.getByRole("alert")).toContainText("native file dialog is available in the desktop app");
});
