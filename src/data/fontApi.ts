import { invoke } from "@tauri-apps/api/core";
import { getCore } from "./core";

export async function runToolchainProbe(): Promise<string> {
  const core = await getCore();
  const native = await invoke<string>("toolchain_status");
  return `WASM: 2 + 3 = ${core.add(2, 3)} | ${native}`;
}
