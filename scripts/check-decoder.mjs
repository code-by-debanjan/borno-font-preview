import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import init, { decoder_table_count } from "../crates/borno-core/pkg/borno_core.js";

await init({
  module_or_path: await readFile(new URL("../crates/borno-core/pkg/borno_core_bg.wasm", import.meta.url)),
});
for (const extension of ["woff", "woff2"]) {
  const bytes = await readFile(new URL(
    `../tests/fixtures/files/noto-sans-latin-400-normal.${extension}`, import.meta.url,
  ));
  const count = decoder_table_count(bytes);
  assert.ok(count >= 10 && count <= 128);
  console.log(`WASM ${extension}: valid SFNT, ${count} tables`);
}
