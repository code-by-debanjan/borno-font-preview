import { chromium, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";

const appPid = process.env.BORNO_PID;
if (!appPid) throw new Error("Set BORNO_PID to the native Borno process ID.");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
try {
  const page = browser.contexts()[0].pages().find((page) =>
    page.url().includes("tauri.localhost") || page.url().includes("localhost"));
  if (!page) throw new Error("Borno native webview not found.");
  const identifier = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke("plugin:app|identifier"));
  if (identifier !== "com.borno.fontpreview.validation")
    throw new Error("Build with the isolated validation identifier; never run this helper against a user's library.");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const invoke = (command, args = {}) => page.evaluate(({ command, args }) =>
    window.__TAURI_INTERNALS__.invoke(command, args), { command, args });
  await page.goto(new URL("/#/tester", page.url()).href);
  const input = page.getByRole("textbox", { name: "Display text" });
  const stored = async () => (await invoke("list_font_records")).find((font) => font.fileName === "NotoSans.ttf");
  if (process.env.BORNO_NATIVE_RESTORE === "1") {
    await expect(input).toHaveValue("Native restart proof.\nHamburgefonts ea 0123456789", { timeout: 20_000 });
    await expect(input).toHaveCSS("font-variation-settings", /"wght" 900/);
    await expect(page.locator(".stroke-layer")).toHaveCSS("-webkit-text-stroke-width", "12px");
    await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0.5) 6px 0px 8px");
    const record = await stored();
    const saved = await invoke("load_settings", { id: record.id });
    expect(saved.settings.border.opacity).toBe(0.5);
    expect(saved.settings.shadow.angle).toBe(0);
    const records = await invoke("list_font_records");
    expect(records.length).toBe(5);
    for (const record of records) expect(await page.evaluate((family) => [...document.fonts].some(
      (face) => face.family === family && face.status === "loaded",
    ), record.familyKey)).toBe(true);
    expect(errors).toEqual([]);
    console.log("Real process restart: SQLite originals, five FontFaces, text, axes, border and shadow restored.");
  } else {
    if ((await invoke("list_font_records")).length)
      throw new Error("Use a fresh isolated validation profile for the initial pass.");
    async function pick(file, name) {
      await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
      await promisify(execFile)("powershell.exe", [
        "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", resolve("scripts\\select-font.ps1"),
        "-Path", resolve(file), "-AppProcessId", appPid,
      ], { timeout: 30_000 });
      if (name) await expect(input).toHaveValue(name, { timeout: 20_000 });
    }
    for (const [file, name] of [
      ["NotoSans.ttf", "Noto Sans"],
      ["SourceSerif4-Regular.otf", "Source Serif 4"],
      ["noto-sans-latin-400-normal.woff2", "Noto Sans"],
      ["noto-sans-bengali-bengali-400-normal.woff2", "Noto Sans Bengali"],
      ["noto-naskh-arabic-arabic-400-normal.woff2", "Noto Naskh Arabic"],
    ]) {
      await pick(`tests\\fixtures\\files\\${file}`, name);
      const family = await input.evaluate((node) => getComputedStyle(node).fontFamily.replaceAll('"', ""));
      expect(family).toMatch(/^borno_.+_[a-f0-9]{64}$/);
      expect(await page.evaluate((family) => [...document.fonts].some(
        (face) => face.family === family && face.status === "loaded",
      ), family)).toBe(true);
      console.log(`Native picker / binary read / metadata / FontFace passed: ${file}`);
    }
    const records = await invoke("list_font_records");
    const compressed = records.find((font) => font.originalType === "woff2");
    const cacheSize = await page.evaluate(async (hash) =>
      new Uint8Array(await window.__TAURI_INTERNALS__.invoke("cache_get", { hash })).length, compressed.id);
    expect(cacheSize).toBeGreaterThan(1000);
    await pick("README.md");
    await expect(page.locator(".load-error")).toContainText("Unrecognized font format");
    await expect(input).toHaveValue("Noto Naskh Arabic");
    await page.getByRole("button", { name: "Dismiss font loading error" }).click();
    const denied = await page.evaluate(async () => {
      try {
        await window.__TAURI_INTERNALS__.invoke("read_font_file", { path: "C:\\Windows\\win.ini" });
        throw new Error("Unexpected arbitrary read");
      } catch (error) { return String(error); }
    });
    expect(denied).toContain("Access denied");
    await page.getByRole("button", { name: "Arabic", exact: true }).click();
    await expect(input).toHaveAttribute("dir", "rtl");
    await page.getByRole("switch", { name: "Border", exact: true }).click();
    await page.getByRole("switch", { name: "Shadow", exact: true }).click();
    await page.screenshot({ path: "docs\\evidence\\effects-arabic-windows-webview2.png", fullPage: true });
    await page.getByRole("banner").getByRole("button", { name: "Noto Sans Bengali", exact: true }).click();
    await page.getByRole("button", { name: "Bengali", exact: true }).click();
    await page.getByRole("switch", { name: "Border", exact: true }).click();
    await page.getByRole("switch", { name: "Shadow", exact: true }).click();
    await expect(page.locator(".fill-layer")).toHaveAttribute("lang", "bn");
    await page.screenshot({ path: "docs\\evidence\\effects-bengali-windows-webview2.png", fullPage: true });
    const variable = records.find((font) => font.fileName === "NotoSans.ttf");
    const variableIndex = records.indexOf(variable);
    await page.getByRole("banner").getByRole("button", { name: "Noto Sans", exact: true }).nth(variableIndex).click();
    await page.getByRole("slider", { name: "Axis wght", exact: true }).focus();
    await page.keyboard.press("End");
    await expect(input).toHaveCSS("font-variation-settings", /"wght" 900/);
    await page.getByRole("switch", { name: "Border", exact: true }).click();
    await page.getByRole("slider", { name: "Border thickness" }).focus();
    await page.keyboard.press("End");
    await page.getByRole("slider", { name: "Border opacity" }).evaluate((node) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(node, "0.5");
      node.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect(page.locator(".stroke-layer")).toHaveCSS("-webkit-text-stroke-color", "rgba(193, 68, 59, 0.5)");
    await page.getByRole("switch", { name: "Shadow", exact: true }).click();
    await page.getByRole("slider", { name: "Shadow angle" }).focus();
    await page.keyboard.press("Home");
    await expect(page.locator(".shadow-layer")).toHaveCSS("text-shadow", "rgba(0, 0, 0, 0.5) 6px 0px 8px");
    await input.fill("Hamburgefonts ea.\n" + "Wrapped proof text. ".repeat(100));
    await input.evaluate((node) => { node.scrollTop = 250; });
    await expect(page.locator(".effect-scroll")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -250)");
    await input.focus();
    await page.keyboard.press("Control+End");
    await page.keyboard.type(" Native edit");
    await expect(page.locator(".fill-layer")).toContainText(" Native edit");
    await input.fill("Native restart proof.\nHamburgefonts ea 0123456789");
    await expect.poll(async () => (await invoke("load_settings", { id: variable.id }))?.text)
      .toBe("Native restart proof.\nHamburgefonts ea 0123456789");
    await expect.poll(async () => (await invoke("load_settings", { id: variable.id }))?.settings.shadow.enabled).toBe(true);
    await page.getByRole("heading", { name: "Tester", exact: true }).click();
    await page.screenshot({ path: "docs\\evidence\\effects-windows-webview2.png", fullPage: true });
    await page.getByRole("group", { name: "Display Box theme" }).getByRole("button", { name: "Light", exact: true }).click();
    await page.getByRole("heading", { name: "Tester", exact: true }).click();
    await page.screenshot({ path: "docs\\evidence\\effects-light-windows-webview2.png", fullPage: true });
    await page.getByRole("group", { name: "Display Box theme" }).getByRole("button", { name: "Dark", exact: true }).click();
    await expect.poll(async () => (await invoke("load_settings", { id: variable.id }))?.settings.boxTheme).toBe("dark");
    expect(errors).toEqual([]);
    console.log("Native WOFF cache, path denial, script hints, layered effects, scroll, edit and SQLite settings passed.");
    console.log("Close and relaunch the same isolated binary, then run with BORNO_NATIVE_RESTORE=1.");
  }
} finally {
  await browser.close();
}
