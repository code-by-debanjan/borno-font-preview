import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";

test("compares three registered fonts in equal columns with shared scrolling", async ({ page }) => {
  await mockPicker(page, ["noto-sans-latin-400-normal.woff2", "SourceSerif4-Regular.otf", "noto-sans-bengali-bengali-400-normal.woff2"]);
  await loadFont(page);
  const load = page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true });
  await expect(page.locator(".font-chip")).toHaveCount(1);
  await load.click();
  await expect(page.locator(".font-chip")).toHaveCount(2);
  await load.click();
  await expect(page.locator(".font-chip")).toHaveCount(3);
  const families = await page.locator(".display-input").evaluate(() => [...document.fonts].map((face) => face.family));
  await page.getByRole("navigation").getByRole("link", { name: "Compare", exact: true }).click();
  const text = "Shared proof\n".repeat(100);
  await page.getByRole("textbox", { name: "Shared comparison text" }).fill(text);
  const columns = page.locator(".compare-column");
  await expect(columns).toHaveCount(3);
  const widths: number[] = [];
  for (const column of await columns.all()) {
    widths.push((await column.boundingBox())!.width);
    const preview = column.locator(".comparison-text");
    await expect(preview).toHaveText(text);
    const family = await preview.evaluate((node) => getComputedStyle(node).fontFamily.replaceAll('"', ""));
    expect(families).toContain(family);
  }
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
  const scroll = page.getByLabel("Synced font comparisons");
  await scroll.evaluate((node) => { node.scrollTop = 200; });
  expect(await scroll.evaluate((node) => node.scrollTop)).toBe(200);
  const positions = await page.locator(".comparison-text").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().top));
  expect(new Set(positions).size).toBe(1);
  await page.getByRole("navigation").getByRole("link", { name: "Specimen", exact: true }).click();
  for (const row of await page.locator("[data-size]").all()) {
    const size = await row.getAttribute("data-size");
    await expect(row).toHaveCSS("font-size", `${size}px`);
    await expect(row).toHaveText("Noto Sans Bengali");
  }
  await expect(page.locator("[data-size]")).toHaveCount(11);
});
