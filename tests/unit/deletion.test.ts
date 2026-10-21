import { expect, it } from "vitest";
import { selectionAfterDelete } from "../../src/state/fonts";
import type { FontAsset } from "../../src/data/models";

const assets: FontAsset[] = ["a", "b", "c"].map((id) => ({
  id, familyKey: id, displayName: id, fileName: id, originalType: "ttf", bytes: new Uint8Array(),
}));
it("selects next, previous, empty, or preserves the active font", () => {
  expect(selectionAfterDelete(assets, "b", "b")?.id).toBe("c");
  expect(selectionAfterDelete(assets, "c", "c")?.id).toBe("b");
  expect(selectionAfterDelete([assets[0]], "a", "a")).toBeNull();
  expect(selectionAfterDelete(assets, "b", "a")).toBe(assets[1]);
});
