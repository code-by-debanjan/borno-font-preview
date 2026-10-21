import { chromium, expect } from "@playwright/test";

const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
try {
  const context = browser.contexts()[0];
  const page = context.pages().find((page) => page.url().includes("tauri.localhost"));
  if (!page) throw new Error("No Borno Tauri webview found on CDP port 9223.");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.reload();
  await page.getByRole("button", { name: "Check toolchain" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "WASM: 2 + 3 = 5 | Tauri native command ready",
  );
  expect(errors).toEqual([]);
  console.log(await page.getByRole("status").textContent());
  console.log(await page.evaluate(() => navigator.userAgent));
} finally {
  await browser.close();
}
