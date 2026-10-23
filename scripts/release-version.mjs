import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export function validateVersion(version) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version))
    throw new Error("Use MAJOR.MINOR.PATCH without v, leading zeros or prerelease suffixes.");
  const [major, minor, patch] = version.split(".").map(Number);
  if (major > 255 || minor > 255 || patch > 65535)
    throw new Error("MSI requires major/minor <= 255 and patch <= 65535.");
  return version;
}

export function replacePackageVersion(text, name, version) {
  const pattern = new RegExp(`(\\[\\[package\\]\\]\\r?\\nname = "${name}"\\r?\\nversion = ")[^"]+(")`, "g");
  const matches = [...text.matchAll(pattern)];
  if (matches.length !== 1) throw new Error(`Expected exactly one ${name} lockfile package.`);
  return text.replace(pattern, (_, prefix, suffix) => `${prefix}${version}${suffix}`);
}

export async function setVersion(version) {
  validateVersion(version);
  const files = ["package.json", "package-lock.json", "src-tauri/tauri.conf.json"];
  const updates = [];
  for (const file of files) {
    const json = JSON.parse(await readFile(file, "utf8"));
    json.version = version;
    if (file === "package-lock.json") json.packages[""].version = version;
    updates.push([file, `${JSON.stringify(json, null, 2)}\n`]);
  }
  const manifest = await readFile("src-tauri/Cargo.toml", "utf8");
  const pattern = /(\[package\][\s\S]*?\nversion = ")[^"]+(")/;
  if (!pattern.test(manifest)) throw new Error("Native package version not found.");
  updates.push(["src-tauri/Cargo.toml", manifest.replace(pattern, (_, prefix, suffix) => `${prefix}${version}${suffix}`)]);
  updates.push(["Cargo.lock", replacePackageVersion(await readFile("Cargo.lock", "utf8"), "borno", version)]);
  for (const [file, contents] of updates) await writeFile(file, contents);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await setVersion(process.argv[2] ?? "");
}
