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
    const preview = page.getByLabel("Font preview");
    await expect(preview).toContainText(file.replace(/\.[^.]+$/, ""), { timeout: 15_000 });
    const family = await preview.evaluate((node) => getComputedStyle(node).fontFamily.replaceAll('"', ""));
    expect(family).toMatch(/^borno_.+_[a-f0-9]{64}$/);
    expect(await page.evaluate((family) => [...document.fonts].some(
      (face) => face.family === family && face.status === "loaded",
    ), family)).toBe(true);
    console.log(`Native picker + binary IPC + WASM sniff + FontFace: ${file} passed.`);
  }
  await pick("README.md");
  await expect(page.getByRole("alert")).toContainText("Unrecognized font format");
  await expect(page.getByLabel("Font preview")).toContainText("SourceSerif4-Regular");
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
} finally {
  await browser.close();
}
