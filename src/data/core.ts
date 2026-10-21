import init, { add } from "../../crates/borno-core/pkg/borno_core";

let ready: Promise<unknown> | undefined;

export async function getCore() {
  ready ??= init();
  await ready;
  return { add };
}
