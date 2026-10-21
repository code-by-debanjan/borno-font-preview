import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Page } from "@playwright/test";

export async function mockPicker(page: Page, fixture: string | number[], pickedName?: string) {
  const bytes = typeof fixture === "string"
    ? [...await readFile(resolve("tests", "fixtures", "files", fixture))] : fixture;
  await page.addInitScript(({ bytes, path }) => {
    Object.defineProperty(window, "isTauri", { value: true });
    Object.defineProperty(window, "__TAURI_INTERNALS__", { value: {
      invoke: async (command: string, args?: { hash?: string; bytes?: number[] }) => {
        if (command === "cache_get") {
          const stored = localStorage.getItem(`cache:${args?.hash}`);
          if (stored) localStorage.setItem("cache-hit", "true");
          return Uint8Array.from(stored ? JSON.parse(stored) : []).buffer;
        }
        if (command === "cache_put") {
          localStorage.setItem(`cache:${args?.hash}`, JSON.stringify(args?.bytes));
          return;
        }
        if (command === "pick_font_files") return [path];
        if (command === "read_font_file") return Uint8Array.from(bytes).buffer;
        throw new Error(`Unexpected command: ${command}`);
      },
    } });
  }, { bytes, path: `C:\\fixtures\\${pickedName || (typeof fixture === "string" ? fixture : "invalid.ttf")}` });
}

export async function loadFont(page: Page) {
  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
}
