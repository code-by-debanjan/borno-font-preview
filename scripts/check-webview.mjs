import { chromium, expect } from "@playwright/test";

const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
try {
  const context = browser.contexts()[0];
  const page = context.pages().find((page) => page.url().includes("tauri.localhost"));
  if (!page) throw new Error("No Borno Tauri webview found on CDP port 9223.");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.reload();
  for (const [label, title] of [["Home", "Font library"], ["Tester", "Tester"], ["Compare", "Compare"],
    ["Specimen", "Specimen"], ["Settings", "Settings"]]) {
    await page.getByRole("navigation").getByRole("link", { name: label, exact: true }).click();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
  const theme = page.getByRole("banner").getByRole("switch");
  await theme.click();
  const isLight = await theme.getAttribute("aria-checked") === "true";
  await expect(page.locator("html")).toHaveAttribute("data-theme", isLight ? "light" : "dark");
  expect(errors).toEqual([]);
  console.log("Native WebView2: all routes and live chrome theme passed.");
  console.log(await page.evaluate(() => navigator.userAgent));
} finally {
  await browser.close();
}
