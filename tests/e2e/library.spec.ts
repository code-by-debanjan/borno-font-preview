import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("three fonts keep isolated settings, deduplicate, and restore after restart", async ({ page }) => {
  await mockPicker(page, ["NotoSans.ttf", "SourceSerif4-Regular.otf", "noto-sans-bengali-bengali-400-normal.woff2"]);
  await loadFont(page);
  const input = page.getByRole("textbox", { name: "Display text" });
  await expect(input).toBeVisible();
  const load = page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true });
  for (let index = 0; index < 3; index++) {
    if (index > 0) await load.click();
    await expect(input).toBeVisible();
    await input.fill(`Proof for font ${index}`);
    await page.getByRole("slider", { name: "Font size", exact: true }).focus();
    await page.keyboard.press(index === 1 ? "End" : "Home");
  }
  const chips = page.getByRole("banner").locator(".chip[aria-pressed]");
  await expect(chips).toHaveCount(3);
  for (const index of [0, 2, 1, 0]) {
    await chips.nth(index).click();
    await expect(input).toHaveValue(`Proof for font ${index}`);
    await expect(input).toHaveCSS("font-size", index === 1 ? "200px" : "8px");
  }
  await load.click();
  await expect(chips).toHaveCount(3);
  await expect.poll(async () => page.evaluate(() => Object.keys(localStorage)
    .filter((key) => key.startsWith("settings:")).length)).toBe(3);
  await page.reload();
  await expect(chips).toHaveCount(3);
  for (const index of [2, 1, 0]) {
    await chips.nth(index).click();
    await expect(input).toHaveValue(`Proof for font ${index}`);
    await expect(input).toHaveCSS("font-size", index === 1 ? "200px" : "8px");
  }
});
