import { chromium, expect } from "@playwright/test";

const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
try {
  const page = browser.contexts()[0].pages().find((page) => page.url().includes("tauri.localhost"));
  if (!page) throw new Error("Borno native webview not found.");
  await page.goto(new URL("/spikes/stroke/index.html", page.url()).href);
  await expect(page.locator(".single")).toHaveCount(12);
  await expect(page.locator(".layered")).toHaveCount(12);
  await page.evaluate(() => document.fonts.ready);
  for (const family of ["SpikeSans", "SpikeVariable", "SpikeSerif", "SpikeBengali", "SpikeArabic"]) {
    expect(await page.evaluate((family) => [...document.fonts].some(
      (face) => face.family === family && face.status === "loaded",
    ), family)).toBe(true);
  }
  await expect(page.locator(".single").first()).toHaveCSS("paint-order", /^stroke(?: fill)?$/);
  await page.screenshot({ path: "docs/evidence/stroke-windows-webview2.png", fullPage: true });
  console.log("Native WebView2: all 24 cases, all five local fonts loaded; screenshot saved.");
} finally {
  await browser.close();
}
