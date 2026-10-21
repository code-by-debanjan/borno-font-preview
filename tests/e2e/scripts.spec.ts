import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("Arabic switches direction; warnings reappear after text changes", async ({ page }) => {
  await mockPicker(page, "noto-sans-latin-400-normal.woff2");
  await loadFont(page);
  const input = page.getByRole("textbox", { name: "Display text" });
  await expect(input).toBeVisible();
  await input.fill("مرحبا");
  await expect(input).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("alert")).toContainText("showing fallback");
  await page.getByRole("button", { name: "Dismiss glyph warning" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await input.fill("مرحبا بالعالم");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("alert").focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await input.fill("Latin");
  await expect(input).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

for (const [file, sample] of [
  ["noto-naskh-arabic-arabic-400-normal.woff2", "Arabic"],
  ["noto-sans-bengali-bengali-400-normal.woff2", "Bengali"],
] as const) {
  test(`matching ${sample} sample has real cmap coverage`, async ({ page }) => {
    await mockPicker(page, file);
    await loadFont(page);
    await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
    await page.getByRole("button", { name: sample, exact: true }).click();
    if (sample === "Arabic") {
      // The Fontsource Arabic-only subset excludes the sample's ASCII period.
      await expect(page.getByRole("alert")).toContainText("1 characters");
      const input = page.getByRole("textbox", { name: "Display text" });
      await input.fill((await input.inputValue()).replace(".", ""));
    }
    await expect(page.getByRole("alert")).toHaveCount(0);
    if (sample === "Arabic") await expect(page.getByRole("textbox", { name: "Display text" })).toHaveAttribute("dir", "rtl");
  });
}
