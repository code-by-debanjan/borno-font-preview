import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";

async function chooseFonts(page: Page, names: string[]) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await (await chooser).setFiles(names.map((name) => resolve("tests", "fixtures", "files", name)));
}

test("browser fonts, settings and preferences survive reload and can be removed", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await chooseFonts(page, ["NotoSans.ttf", "noto-sans-latin-400-normal.woff2"]);
  const chips = page.locator(".font-chip");
  const input = page.getByRole("textbox", { name: "Display text" });
  await expect(chips).toHaveCount(2);
  await input.fill("Browser proof");
  await page.getByRole("slider", { name: "Font size", exact: true }).focus();
  await page.keyboard.press("End");
  await page.getByRole("banner").getByRole("switch", { name: "Light app theme" }).click();
  await expect.poll(() => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("borno-font-preview");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction(["settings", "preferences"]);
    const settings = tx.objectStore("settings").getAll();
    const preferences = tx.objectStore("preferences").get("app");
    return new Promise<boolean>((resolve, reject) => {
      tx.oncomplete = () => {
        db.close();
        resolve(settings.result.some((item: { text: string }) => item.text === "Browser proof") &&
          JSON.parse(preferences.result).theme === "light");
      };
      tx.onerror = () => reject(tx.error);
    });
  })).toBe(true);

  await page.reload();
  await expect(chips).toHaveCount(2);
  await chips.nth(1).getByRole("button", { name: "Noto Sans", exact: true }).click();
  await expect(input).toHaveValue("Browser proof");
  await expect(input).toHaveCSS("font-size", "200px");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await chooseFonts(page, ["noto-sans-latin-400-normal.woff2"]);
  await expect(chips).toHaveCount(2);
  await page.getByRole("navigation").getByRole("link", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Clear cache" }).click();
  await expect(page.getByRole("status")).toContainText("Decoded cache cleared");
  await page.getByRole("banner").getByRole("button", { name: "Remove Noto Sans", exact: true }).first().click();
  await expect(chips).toHaveCount(1);
  await page.reload();
  await expect(chips).toHaveCount(1);
  await page.getByRole("banner").getByRole("button", { name: "Remove Noto Sans", exact: true }).click();
  await expect(chips).toHaveCount(0);
  await page.reload();
  await expect(chips).toHaveCount(0);
});

test("browser reports invalid font files without losing the library", async ({ page }) => {
  await page.goto("/");
  await chooseFonts(page, ["SourceSerif4-Regular.otf"]);
  await expect(page.locator(".font-chip")).toHaveCount(1);
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await (await chooser).setFiles({ name: "invalid.ttf", mimeType: "font/ttf", buffer: Buffer.from([1, 2, 3, 4]) });
  await expect(page.getByRole("alert")).toContainText("Unrecognized font format");
  await expect(page.locator(".font-chip")).toHaveCount(1);
});

test("cancelling the browser picker leaves the app usable", async ({ page }) => {
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true }).click();
  await (await chooser).setFiles([]);
  await expect(page.getByRole("banner").getByRole("button", { name: "+ Load font", exact: true })).toBeEnabled();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
