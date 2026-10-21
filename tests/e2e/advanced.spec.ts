import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("variable axes and actual OpenType controls update live and persist", async ({ page }) => {
  await mockPicker(page, ["NotoSans.ttf", "SourceSerif4-Regular.otf"]);
  await loadFont(page);
  const input = page.getByRole("textbox", { name: "Display text" });
  await expect(input).toBeVisible();
  await page.getByRole("slider", { name: "Axis wght", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("font-variation-settings", /"wght" 900/);
  const liga = page.getByRole("switch", { name: "OpenType liga", exact: true });
  await expect(liga).toBeChecked();
  await liga.click();
  await expect(input).toHaveCSS("font-feature-settings", /"liga" 0/);
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await expect(input).toHaveValue("Source Serif 4");
  await expect(page.getByRole("region", { name: "Variable axes" })).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Noto Sans", exact: true }).click();
  await expect(input).toHaveCSS("font-variation-settings", /"wght" 900/);
  await expect(liga).not.toBeChecked();
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage)
    .filter((key) => key.startsWith("settings:")).some((key) =>
      JSON.parse(localStorage.getItem(key)!).settings.variableAxisValues.wght === 900))).toBe(true);
  await page.reload();
  await expect(input).toHaveCSS("font-variation-settings", /"wght" 900/);
  await expect(input).toHaveCSS("font-feature-settings", /"liga" 0/);
});
