import { expect, test, type Locator } from "@playwright/test";
import { loadFont, mockPicker } from "./font-helpers";

async function setColor(input: Locator, color: string) {
  await input.evaluate((element, value) => {
    if (!(element instanceof HTMLInputElement)) throw new Error("Expected color input");
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (!setter) throw new Error("Input value setter unavailable");
    setter.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }, color);
}

test.beforeEach(async ({ page }) => {
  await mockPicker(page, "NotoSans.ttf");
  await loadFont(page);
  await expect(page.getByRole("textbox", { name: "Display text" })).toBeVisible();
});

test("edits plain text, never truncates paragraphs, and scrolls first-line guides", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Display text" });
  const text = "<b>Plain text only</b>\n" + "Paragraph with live letterforms.\n".repeat(100);
  await input.fill(text);
  await expect(input).toHaveValue(text);
  await expect(page.locator(".display-box b")).toHaveCount(0);
  expect(await input.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
  await input.evaluate((node) => { node.scrollTop = 300; });
  await expect(page.locator(".guide-lines > g")).toHaveAttribute("transform", "translate(0 -300)");
  await page.getByRole("navigation").getByRole("link", { name: "Home", exact: true }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Tester", exact: true }).click();
  await expect(input).toHaveValue(text);
});

test("controls update styles and all guide coordinates from actual measurements", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Display text" });
  const guide = page.locator('[data-guide="baseline"]');
  await expect(page.locator("[data-guide]")).toHaveCount(4);
  const before = await guide.getAttribute("y1");
  await page.getByRole("slider", { name: "Font size", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("font-size", "200px");
  await expect(guide).not.toHaveAttribute("y1", before!);
  await page.getByRole("slider", { name: "Line height", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("line-height", "600px");
  await page.getByRole("slider", { name: "Letter spacing", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("letter-spacing", "20px");
  await page.getByRole("group", { name: "Text alignment" }).getByRole("button", { name: "Center" }).click();
  await expect(input).toHaveCSS("text-align", "center");
  const expected = await input.evaluate((node) => {
    const css = getComputedStyle(node);
    const canvas = document.createElement("canvas").getContext("2d");
    if (!canvas) throw new Error("No canvas context");
    canvas.font = `${css.fontSize} ${css.fontFamily}`;
    const metrics = canvas.measureText("Hg");
    const baseline = 32 + (Number.parseFloat(css.lineHeight) -
      metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2 + metrics.fontBoundingBoxAscent;
    return {
      "cap height": baseline - canvas.measureText("H").actualBoundingBoxAscent,
      "x-height": baseline - canvas.measureText("x").actualBoundingBoxAscent,
      baseline, descender: baseline + metrics.fontBoundingBoxDescent,
    };
  });
  for (const [label, y] of Object.entries(expected)) {
    const line = page.locator(`[data-guide="${label}"]`);
    // Table metrics are used when each metric is within 1px of the engine.
    expect(Math.abs(Number(await line.getAttribute("y1")) - y)).toBeLessThanOrEqual(2);
    expect(await line.getAttribute("y2")).toBe(await line.getAttribute("y1"));
  }
});

test("box theme and custom colours are independent of chrome", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Display text" });
  const chrome = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("group", { name: "Display Box theme" }).getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", chrome!);
  await expect(input).toHaveCSS("color", "rgb(32, 31, 28)");
  await expect(page.locator(".display-box")).toHaveCSS("background-color", "rgb(251, 250, 247)");
  await setColor(page.getByLabel("Text colour", { exact: true }), "#123456");
  await setColor(page.getByLabel("Background colour", { exact: true }), "#fedcba");
  await expect(input).toHaveCSS("color", "rgb(18, 52, 86)");
  await expect(page.locator(".display-box")).toHaveCSS("background-color", "rgb(254, 220, 186)");
  const guideColor = await page.locator("[data-guide]").first().evaluate((node) => getComputedStyle(node).stroke);
  await page.getByRole("banner").getByRole("switch").click();
  await expect(input).toHaveCSS("color", "rgb(18, 52, 86)");
  await expect(page.locator(".display-box")).toHaveCSS("background-color", "rgb(254, 220, 186)");
  await expect(page.locator("[data-guide]").first()).toHaveCSS("stroke", guideColor);
});

test("panel tabs have fixed width and keyboard navigation", async ({ page }) => {
  const panel = page.getByRole("complementary", { name: "Font controls and information" });
  const before = await panel.boundingBox();
  await page.getByRole("tab", { name: "Controls", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Info", exact: true })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("Noto Sans");
  expect((await panel.boundingBox())?.width).toBe(before?.width);
  await page.keyboard.press("Home");
  await expect(page.getByRole("slider", { name: "Font size", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Variable axes" })).toBeVisible();
});
