import { expect, test } from "@playwright/test";
import { loadFont, mockPicker, setColor } from "./font-helpers";

test("layered border retains layout, editing, scroll and per-font persistence", async ({ page }) => {
  await mockPicker(page, ["NotoSans.ttf", "SourceSerif4-Regular.otf"]);
  await loadFont(page);
  const input = page.getByRole("textbox", { name: "Display text" });
  const before = await input.getAttribute("style");
  await expect(page.getByRole("slider", { name: "Border thickness" })).toHaveCount(0);
  await page.getByRole("switch", { name: "Border", exact: true }).click();
  await page.getByRole("slider", { name: "Border thickness" }).focus();
  await page.keyboard.press("End");
  await expect(page.locator(".stroke-layer")).toHaveCSS("-webkit-text-stroke-width", "12px");
  await expect(page.locator(".fill-layer")).toHaveCSS("color", "rgb(237, 236, 231)");
  await expect(input).toHaveCSS("color", "rgba(0, 0, 0, 0)");
  await expect(input).toHaveCSS("caret-color", "rgb(237, 236, 231)");
  const text = "Hamburgefonts ea العربية বাংলা\n" + "A long line of proof text with spaces. ".repeat(100);
  await input.fill(text);
  await expect(page.locator(".fill-layer")).toHaveText(text);
  expect(await page.locator(".effect-viewport").getAttribute("aria-hidden")).toBe("true");
  const layout = await input.evaluate((node) => {
    const properties = ["font-family", "font-size", "line-height", "letter-spacing", "padding",
      "white-space", "overflow-wrap", "text-align", "font-variation-settings", "font-feature-settings"];
    const values = (element: Element) => properties.map((key) => getComputedStyle(element).getPropertyValue(key));
    return { input: values(node), layers: [...document.querySelectorAll(".effect-layer")].map(values) };
  });
  for (const layer of layout.layers) expect(layer).toEqual(layout.input);
  expect(await page.locator(".fill-layer").evaluate((node) => node.clientWidth))
    .toBe(await input.evaluate((node) => node.clientWidth));
  await input.evaluate((node) => { node.scrollTop = 250; });
  await expect(page.locator(".effect-scroll")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -250)");
  await input.focus();
  await page.keyboard.press("Control+End");
  await page.keyboard.type(" edited");
  await expect(page.locator(".fill-layer")).toContainText(" edited");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await expect(input).toHaveValue("Source Serif 4");
  await expect(page.locator(".effect-viewport")).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Noto Sans", exact: true }).click();
  await expect(page.locator(".stroke-layer")).toHaveCSS("-webkit-text-stroke-width", "12px");
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage)
    .filter((key) => key.startsWith("settings:")).some((key) =>
      JSON.parse(localStorage.getItem(key)!).settings.border.thickness === 12))).toBe(true);
  await page.reload();
  await expect(page.locator(".stroke-layer")).toHaveCSS("-webkit-text-stroke-width", "12px");
  await page.getByRole("switch", { name: "Border", exact: true }).click();
  await expect(page.locator(".effect-viewport")).toHaveCount(0);
  await expect(input).toHaveAttribute("style", before!);
});

test("shadow controls, layer order and independent disabling survive restart", async ({ page }) => {
  await mockPicker(page, ["NotoSans.ttf", "SourceSerif4-Regular.otf"]);
  await loadFont(page);
  const input = page.getByRole("textbox", { name: "Display text" });
  const before = await input.getAttribute("style");
  await expect(page.getByRole("slider", { name: "Shadow angle" })).toHaveCount(0);
  await page.getByRole("switch", { name: "Shadow", exact: true }).click();
  await page.getByRole("slider", { name: "Shadow angle" }).focus();
  await page.keyboard.press("Home");
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0.5) 6px 0px 8px");
  await page.getByRole("slider", { name: "Shadow spread" }).focus();
  await page.keyboard.press("End");
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0.5) 40px 0px 8px");
  await page.getByRole("slider", { name: "Shadow thickness" }).focus();
  await page.keyboard.press("End");
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0.5) 40px 0px 40px");
  await page.getByRole("slider", { name: "Shadow density" }).focus();
  await page.keyboard.press("Home");
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0) 40px 0px 40px");
  await page.getByRole("switch", { name: "Border", exact: true }).click();
  expect(await page.locator(".effect-scroll > div").evaluateAll((nodes) => nodes.map((node) => node.className)))
    .toEqual(["effect-layer shadow-layer", "effect-layer stroke-layer", "effect-layer fill-layer"]);
  await expect(input).toHaveCSS("caret-color", "rgb(237, 236, 231)");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await expect(input).toHaveValue("Source Serif 4");
  await expect(page.locator(".shadow-layer")).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Noto Sans", exact: true }).click();
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0) 40px 0px 40px");
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage)
    .filter((key) => key.startsWith("settings:")).some((key) =>
      JSON.parse(localStorage.getItem(key)!).settings.shadow.spread === 40))).toBe(true);
  await page.reload();
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0) 40px 0px 40px");
  await page.getByRole("switch", { name: "Shadow", exact: true }).click();
  await expect(page.locator(".shadow-layer")).toHaveCount(0);
  await expect(page.locator(".stroke-layer")).toHaveCount(1);
  await page.getByRole("switch", { name: "Border", exact: true }).click();
  await expect(page.locator(".effect-viewport")).toHaveCount(0);
  await expect(input).toHaveAttribute("style", before!);
});

test("effect colours are independent of fill and each other", async ({ page }) => {
  await mockPicker(page, "NotoSans.ttf");
  await loadFont(page);
  await page.getByRole("switch", { name: "Border", exact: true }).click();
  await page.getByRole("switch", { name: "Shadow", exact: true }).click();
  await setColor(page.getByLabel("Border colour", { exact: true }), "#fedcba");
  await setColor(page.getByLabel("Shadow colour", { exact: true }), "#123456");
  await expect(page.locator(".stroke-layer")).toHaveCSS("-webkit-text-stroke-color", "rgb(254, 220, 186)");
  await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", /rgba\(18, 52, 86, 0\.5\)/);
  await expect(page.locator(".fill-layer")).toHaveCSS("color", "rgb(237, 236, 231)");
});
