import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Locator, Page } from "@playwright/test";

export async function setColor(input: Locator, color: string) {
  await input.evaluate((element, value) => {
    if (!(element instanceof HTMLInputElement)) throw new Error("Expected color input");
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (!setter) throw new Error("Input value setter unavailable");
    setter.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }, color);
}

export async function mockPicker(page: Page, fixture: string | number[] | string[], pickedName?: string) {
  const names = typeof fixture === "string" ? [fixture] : typeof fixture[0] === "string" ? fixture as string[] : [];
  const files = names.length ? await Promise.all(names.map(async (name) => ({
    path: `C:\\fixtures\\${pickedName || name}`, bytes: [...await readFile(resolve("tests", "fixtures", "files", name))],
  }))) : [{ path: "C:\\fixtures\\invalid.ttf", bytes: fixture as number[] }];
  await page.addInitScript(({ files }) => {
    let picked = files[0];
    const encode = (bytes: number[]) => {
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 8192)
        binary += String.fromCharCode(...bytes.slice(offset, offset + 8192));
      return btoa(binary);
    };
    const decode = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0)).buffer;
    Object.defineProperty(window, "isTauri", { value: true });
    Object.defineProperty(window, "__TAURI_INTERNALS__", { value: {
      metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
      transformCallback: () => 1,
      invoke: async (command: string, args?: { hash?: string; bytes?: number[]; record?: { id: string }; id?: string; settings?: unknown; value?: string }) => {
        if (command === "load_preferences") return localStorage.getItem("preferences");
        if (command === "save_preferences") { localStorage.setItem("preferences", args?.value || ""); return; }
        if (command === "plugin:event|listen") return 1;
        if (command === "list_font_records") {
          const order: string[] = JSON.parse(localStorage.getItem("font-order") || "[]");
          return order.filter((id) => localStorage.getItem(`font:${id}`))
            .map((id) => JSON.parse(localStorage.getItem(`font:${id}`)!));
        }
        if (command === "save_font_record") {
          const order: string[] = JSON.parse(localStorage.getItem("font-order") || "[]");
          if (args?.record && !order.includes(args.record.id)) {
            order.push(args.record.id);
            localStorage.setItem("font-order", JSON.stringify(order));
          }
          localStorage.setItem(`font:${args?.record?.id}`, JSON.stringify(args?.record));
          localStorage.setItem(`bytes:${args?.record?.id}`, encode(args?.bytes || []));
          return;
        }
        if (command === "read_stored_font") return decode(localStorage.getItem(`bytes:${args?.id}`)!);
        if (command === "save_settings") { localStorage.setItem(`settings:${args?.id}`, JSON.stringify(args?.settings)); return; }
        if (command === "load_settings") return JSON.parse(localStorage.getItem(`settings:${args?.id}`) || "null");
        if (command === "delete_font_record") {
          for (const key of [`font:${args?.id}`, `bytes:${args?.id}`, `settings:${args?.id}`, `cache:${args?.id}`])
            localStorage.removeItem(key);
          return;
        }
        if (command === "clear_cache") {
          for (const key of Object.keys(localStorage)) if (key.startsWith("cache:")) localStorage.removeItem(key);
          return;
        }
        if (command === "cache_get") {
          const stored = localStorage.getItem(`cache:${args?.hash}`);
          if (stored) localStorage.setItem("cache-hit", "true");
          return stored ? decode(stored) : new ArrayBuffer(0);
        }
        if (command === "cache_put") {
          localStorage.setItem(`cache:${args?.hash}`, encode(args?.bytes || []));
          return;
        }
        if (command === "pick_font_files") {
          const index = Number(localStorage.getItem("pick-index") || 0);
          picked = files[Math.min(index, files.length - 1)];
          localStorage.setItem("pick-index", String(index + 1));
          return [picked.path];
        }
        if (command === "read_font_file") return Uint8Array.from(picked.bytes).buffer;
        throw new Error(`Unexpected command: ${command}`);
      },
    } });
  }, { files });
}

export async function loadFont(page: Page) {
  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
}
