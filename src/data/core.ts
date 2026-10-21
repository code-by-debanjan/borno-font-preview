import init, { add, decoder_table_count, sniff, FontType, to_sfnt, parse_font } from "../../crates/borno-core/pkg/borno_core";

let ready: Promise<unknown> | undefined;

export async function getCore() {
  ready ??= init();
  await ready;
  return { add, decoder_table_count, sniff, FontType, to_sfnt, parse_font };
}
