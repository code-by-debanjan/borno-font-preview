import { expect, test } from "@playwright/test";
import { mockPicker, loadFont } from "./font-helpers";
import { SAMPLE_TEXTS, GLYPH_GRID } from "../../src/data/sampleTexts";

test("samples replace text, set language, and make no requests when clicked", async ({ page }) => {
  await mockPicker(page, "SourceSerif4-Regular.otf");
  await loadFont(page);
  const input = page.getByRole("textbox", { name: "Display text" });
  await expect(input).toBeVisible();
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  for (const sample of SAMPLE_TEXTS) {
    await page.getByRole("button", { name: sample.label, exact: true }).click();
    await expect(input).toHaveValue(sample.text);
    await expect(input).toHaveAttribute("lang", sample.language);
  }
  await page.getByRole("button", { name: "Insert glyph grid", exact: true }).click();
  await expect(input).toHaveValue(GLYPH_GRID);
  await page.getByRole("button", { name: "Insert Lorem Ipsum", exact: true }).click();
  await expect(input).toHaveValue(/Lorem ipsum/);
  const reset = page.getByRole("button", { name: "Reset to font's own name" });
  await expect(reset).toHaveClass(/chip-primary/);
  await reset.click();
  await expect(input).toHaveValue("Source Serif 4");
  expect(requests).toEqual([]);
});
