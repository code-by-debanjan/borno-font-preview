import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("a second launch uses the cached SFNT", async ({ page }) => {
  await mockPicker(page, "noto-sans-latin-400-normal.woff2");
  await loadFont(page);
  await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
  await page.reload();
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cache-hit"))).toBe("true");
});
