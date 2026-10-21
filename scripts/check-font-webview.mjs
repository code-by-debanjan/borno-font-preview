import { chromium, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";

const appPid = process.env.BORNO_PID;
if (!appPid) throw new Error("Set BORNO_PID to the native Borno process ID.");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
try {
  const page = browser.contexts()[0].pages().find((page) => page.url().includes("tauri.localhost"));
  if (!page) throw new Error("Borno native webview not found.");
  await page.goto(new URL("/", page.url()).href);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  async function pick(file) {
    await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
    await promisify(execFile)("powershell.exe", [
      "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", resolve("scripts/select-font.ps1"),
      "-Path", resolve(file), "-AppProcessId", appPid,
    ], { timeout: 30_000 });
  }
  for (const file of ["NotoSans.ttf", "SourceSerif4-Regular.otf"]) {
    await pick(`tests/fixtures/files/${file}`);
    const preview = page.getByRole("textbox", { name: "Display text" });
    await expect(preview).toHaveValue(file.replace(/\.[^.]+$/, ""), { timeout: 15_000 });
    const family = await preview.evaluate((node) => getComputedStyle(node).fontFamily.replaceAll('"', ""));
    expect(family).toMatch(/^borno_.+_[a-f0-9]{64}$/);
    expect(await page.evaluate((family) => [...document.fonts].some(
      (face) => face.family === family && face.status === "loaded",
    ), family)).toBe(true);
    console.log(`Native picker + binary IPC + WASM sniff + FontFace: ${file} passed.`);
  }
  await pick("README.md");
  await expect(page.getByRole("alert")).toContainText("Unrecognized font format");
  await expect(page.getByRole("textbox", { name: "Display text" })).toHaveValue("SourceSerif4-Regular");
  await pick("tests/fixtures/files/noto-sans-latin-400-normal.woff2");
  await expect(page.getByRole("alert")).toContainText("WOFF and WOFF2 loading arrives in scenario 3");
  const denied = await page.evaluate(async () => {
    try {
      await window.__TAURI_INTERNALS__.invoke("read_font_file", { path: "C:\\Windows\\win.ini" });
      return "UNEXPECTED READ";
    } catch (error) { return String(error); }
  });
  expect(denied).toContain("Access denied");
  expect(errors).toEqual([]);
  console.log("Native invalid/unsupported input and unselected-path rejection passed.");
  await page.getByRole("button", { name: "Dismiss font loading error" }).click();
  const input = page.getByRole("textbox", { name: "Display text" });
  await input.fill("The quick brown fox jumps over the lazy dog.\n" + "Paragraph proof.\n".repeat(80));
  expect(await input.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
  const baseline = page.locator('[data-guide="baseline"]');
  const oldY = await baseline.getAttribute("y1");
  await page.getByRole("slider", { name: "Font size", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("font-size", "200px");
  await expect(baseline).not.toHaveAttribute("y1", oldY);
  await page.getByRole("slider", { name: "Line height", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("line-height", "600px");
  await page.getByRole("slider", { name: "Letter spacing", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(input).toHaveCSS("letter-spacing", "20px");
  await page.getByRole("group", { name: "Text alignment" }).getByRole("button", { name: "Center" }).click();
  await expect(input).toHaveCSS("text-align", "center");
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("group", { name: "Display Box theme" }).getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(input).toHaveCSS("color", "rgb(32, 31, 28)");
  await page.getByLabel("Text colour", { exact: true }).evaluate((element) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(element, "#123456");
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByLabel("Background colour", { exact: true }).evaluate((element) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(element, "#fedcba");
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(input).toHaveCSS("color", "rgb(18, 52, 86)");
  await expect(page.locator(".display-box")).toHaveCSS("background-color", "rgb(254, 220, 186)");
  await page.getByRole("banner").getByRole("switch").click();
  await expect(input).toHaveCSS("color", "rgb(18, 52, 86)");
  await expect(page.locator(".display-box")).toHaveCSS("background-color", "rgb(254, 220, 186)");
  expect(errors).toEqual([]);
  console.log("Native Display Box editing, scrolling, controls, guides and independent themes passed.");
  for (const [label, value] of [["Font size", "56"], ["Line height", "1.2"], ["Letter spacing", "0"]]) {
    await page.getByRole("slider", { name: label, exact: true }).evaluate((element, value) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      setter.call(element, value);
      element.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);
  }
  await page.getByRole("group", { name: "Text alignment" }).getByRole("button", { name: "Left" }).click();
  await page.getByRole("group", { name: "Display Box theme" }).getByRole("button", { name: "Dark", exact: true }).click();
  if (await page.getByRole("banner").getByRole("switch").getAttribute("aria-checked") === "true") {
    await page.getByRole("banner").getByRole("switch").click();
  }
  await input.fill("The quick brown fox\njumps over the lazy dog.\n\nAa Bb Cc 0123456789");
  await input.evaluate((node) => { node.scrollTop = 0; });
  await page.getByRole("heading", { name: "Tester", exact: true }).click();
  await page.screenshot({ path: "docs/evidence/tester-windows-webview2.png", fullPage: true });
} finally {
  await browser.close();
}
