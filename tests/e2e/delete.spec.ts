import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("deletes active/non-active/last fonts and their persisted state and faces", async ({ page }) => {
  await mockPicker(page, ["noto-sans-latin-400-normal.woff2", "SourceSerif4-Regular.otf", "noto-sans-bengali-bengali-400-normal.woff2"]);
  await loadFont(page);
  const load = page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true });
  const input = page.getByRole("textbox", { name: "Display text" });
  await expect(input).toBeVisible();
  await load.click();
  await expect(input).toHaveValue("Source Serif 4");
  await load.click();
  await expect(input).toHaveValue("Noto Sans Bengali");
  await input.fill("Persistent proof\n".repeat(100));
  await input.evaluate((node) => { node.scrollTop = 300; });
  const family = await page.getByRole("banner").getByRole("button", { name: "Noto Sans", exact: true }).evaluate(() =>
    [...document.fonts].find((face) => face.family.includes("noto-sans-latin"))?.family);
  expect(family).toBeTruthy();
  await page.getByRole("banner").getByRole("button", { name: "Remove Noto Sans", exact: true }).focus();
  await page.keyboard.press("Delete");
  await expect(page.locator(".font-chip")).toHaveCount(2);
  expect(await input.evaluate((node) => node.scrollTop)).toBe(300);
  expect(await page.evaluate((family) => [...document.fonts].some((face) => face.family === family), family)).toBe(false);
  await page.getByRole("banner").getByRole("button", { name: "Remove Noto Sans Bengali", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Source Serif 4");
  await page.getByRole("banner").getByRole("button", { name: "Remove Source Serif 4", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Load a font to get started" })).toBeVisible();
  await page.reload();
  await expect(page.locator(".font-chip")).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => /^(font|settings|bytes|cache):/.test(key)))).toEqual([]);
});
