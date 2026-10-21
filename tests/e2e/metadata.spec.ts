import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

for (const [file, family, variable] of [
  ["NotoSans.ttf", "Noto Sans", true],
  ["SourceSerif4-Regular.otf", "Source Serif 4", false],
  ["noto-sans-latin-400-normal.woff2", "Noto Sans", false],
] as const) {
  test(`metadata for ${file}`, async ({ page }) => {
    await mockPicker(page, file);
    await loadFont(page);
    await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Variable axes" })).toHaveCount(variable ? 1 : 0);
    await page.getByRole("tab", { name: "Info", exact: true }).click();
    const info = page.getByRole("tabpanel");
    await expect(info).toContainText(family);
    await expect(info).toContainText("Units per em");
    await expect(info).toContainText("Glyph count");
    if (file.startsWith("Source")) await expect(info).toContainText("Designer");
    await expect(info.locator(".variable-badge")).toHaveCount(variable ? 1 : 0);
  });
}
