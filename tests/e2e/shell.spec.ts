import { expect, test } from "@playwright/test";

test("rail navigates all screens and app theme changes live", async ({ page }) => {
  await page.goto("/");
  for (const [label, title] of [
    ["Home", "Font library"], ["Tester", "Tester"], ["Compare", "Compare"],
    ["Specimen", "Specimen"], ["Settings", "Settings"],
  ]) {
    await page.getByRole("navigation").getByRole("link", { name: label, exact: true }).click();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("link", { name: label, exact: true }))
      .toHaveAttribute("aria-current", "page");
  }
  const theme = page.getByRole("banner").getByRole("switch", { name: "Light app theme" });
  await theme.click();
  const light = await theme.getAttribute("aria-checked");
  await expect(page.locator("html")).toHaveAttribute("data-theme", light === "true" ? "light" : "dark");
  await expect(page.getByRole("heading", { name: "Bundled font credits" })).toBeVisible();
});

test("interface fonts and licenses are local", async ({ page, request }) => {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:1420") && !request.url().startsWith("data:"))
      externalRequests.push(request.url());
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(externalRequests).toEqual([]);
  for (const font of ["fraunces", "inter", "ibm-plex-mono"]) {
    const license = await request.get(`/licenses/${font}.txt`);
    expect(license.ok()).toBe(true);
    expect(await license.text()).toContain("SIL OPEN FONT LICENSE");
  }
});
