import { beforeEach, expect, it, vi } from "vitest";

vi.mock("../../src/data/fontApi", () => ({
  pickFontFiles: vi.fn(), loadFiles: vi.fn(),
}));
vi.mock("../../src/data/fontRegistry", () => ({ unregisterFont: vi.fn() }));

import { pickFontFiles, loadFiles } from "../../src/data/fontApi";
import { unregisterFont } from "../../src/data/fontRegistry";
import { useFonts } from "../../src/state/fonts";
import type { FontAsset } from "../../src/data/models";

const font: FontAsset = {
  id: "old", familyKey: "borno_old_hash", fileName: "old.ttf", displayName: "Old",
  originalType: "ttf", bytes: new Uint8Array(),
};

beforeEach(() => {
  vi.resetAllMocks();
  useFonts.setState({ font, assets: [font], error: null, loading: false });
  vi.mocked(pickFontFiles).mockResolvedValue(["picked.ttf"]);
});

it("keeps the previous font when validation fails", async () => {
  vi.mocked(loadFiles).mockRejectedValue(new Error("Unrecognized font format"));
  expect(await useFonts.getState().openFont()).toBe(false);
  expect(useFonts.getState().font).toBe(font);
  expect(useFonts.getState().error).toContain("Unrecognized font format");
  expect(useFonts.getState().loading).toBe(false);
  expect(unregisterFont).not.toHaveBeenCalled();
});

it("does not change selection or navigate on cancellation", async () => {
  vi.mocked(pickFontFiles).mockResolvedValue([]);
  vi.mocked(loadFiles).mockResolvedValue([]);
  expect(await useFonts.getState().openFont()).toBe(false);
  expect(useFonts.getState().font).toBe(font);
  expect(useFonts.getState().error).toBe(null);
});

it("keeps both fonts in the library after loading another", async () => {
  const replacement = { ...font, id: "new" };
  vi.mocked(loadFiles).mockResolvedValue([replacement]);
  expect(await useFonts.getState().openFont()).toBe(true);
  expect(useFonts.getState().font).toBe(replacement);
  expect(useFonts.getState().assets).toEqual([font, replacement]);
  expect(unregisterFont).not.toHaveBeenCalled();
});
