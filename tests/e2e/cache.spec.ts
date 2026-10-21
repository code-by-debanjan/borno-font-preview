import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("a second launch uses the cached SFNT", async ({ page }) => {
  await mockPicker(page, "noto-sans-latin-400-normal.woff2");
  await loadFont(page);
  await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
  await page.reload();
  // Restore uses original bytes; remove only the mocked library record to
  // exercise a fresh import against the independently retained decoded cache.
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) if (key.startsWith("font:")) localStorage.removeItem(key);
  });
  await page.reload();
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cache-hit"))).toBe("true");
});
