import { expect, it } from "vitest";
import { contentHash, familyKey } from "../../src/core/utils/hash";

it("hashes bytes using SHA-256, independent of file name", async () => {
  expect(await contentHash(new TextEncoder().encode("abc"))).toBe(
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});

it("produces CSS-safe family keys with hash-based identity", () => {
  expect(familyKey("My font (1).ttf", "abc123")).toBe("borno_My_font__1__abc123");
  expect(familyKey(".ttf", "abc")).toBe("borno_font_abc");
  expect(familyKey('a";color:red.otf', "123")).toMatch(/^[a-zA-Z0-9_-]+$/);
  expect(familyKey("a.ttf", "a")).not.toBe(familyKey("a.ttf", "b"));
});
