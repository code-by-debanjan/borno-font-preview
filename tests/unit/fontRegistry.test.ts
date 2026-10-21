import { afterEach, expect, it, vi } from "vitest";
import { registerFont, unregisterFont } from "../../src/data/fontRegistry";
import type { FontAsset } from "../../src/data/models";

const asset: FontAsset = {
  id: "registry-test", familyKey: "borno_test_hash", displayName: "Test",
  fileName: "test.ttf", originalType: "ttf", bytes: new Uint8Array([0, 1, 0, 0]),
};
afterEach(() => {
  unregisterFont(asset.id);
  vi.unstubAllGlobals();
});

it("registers only after successful loading, reuses identity, and unregisters", async () => {
  const add = vi.fn();
  const remove = vi.fn();
  const load = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("document", { fonts: { add, delete: remove } });
  vi.stubGlobal("FontFace", class {
    family: string;
    constructor(family: string) { this.family = family; }
    load = load;
  });
  await registerFont(asset);
  await registerFont(asset);
  expect(load).toHaveBeenCalledTimes(1);
  expect(add).toHaveBeenCalledTimes(1);
  expect(await registerFont({ ...asset, familyKey: "different_file_same_bytes" })).toBe(asset.familyKey);
  unregisterFont(asset.id);
  expect(remove).toHaveBeenCalledWith(add.mock.calls[0][0]);
});

it("surfaces FontFace rejection without adding a stale face", async () => {
  const add = vi.fn();
  vi.stubGlobal("document", { fonts: { add } });
  vi.stubGlobal("FontFace", class { load = () => Promise.reject(new Error("invalid font")); });
  await expect(registerFont(asset)).rejects.toThrow('Could not load "test.ttf"');
  expect(add).not.toHaveBeenCalled();
});
