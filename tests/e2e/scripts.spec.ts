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

for (const [file, script, text] of [
  ["noto-sans-devanagari-proof.ttf", "Devanagari", "नमस्ते"],
  ["noto-sans-sc-proof.ttf", "CJK", "你好世界"],
] as const) {
  test(`${script} proof shapes without fallback with both effects`, async ({ page }) => {
    await mockPicker(page, file);
    await loadFont(page);
    const input = page.getByRole("textbox", { name: "Display text" });
    await input.fill(text);
    await expect(page.getByRole("alert")).toHaveCount(0);
    await expect(input).toHaveAttribute("dir", "ltr");
    await page.getByRole("switch", { name: "Border", exact: true }).click();
    await page.getByRole("switch", { name: "Shadow", exact: true }).click();
    await expect(page.locator(".fill-layer")).toHaveText(text);
    expect(await page.locator(".fill-layer").evaluate((node) => getComputedStyle(node).fontFamily))
      .toBe(await input.evaluate((node) => getComputedStyle(node).fontFamily));
  });
}
