import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { validateVersion } from "./release-version.mjs";

export function requiredExtensions(platform) {
  if (platform === "windows-x64") return [".exe", ".msi", ".wixpdb"];
  if (platform === "linux-x64") return [".deb", ".rpm", ".AppImage"];
  if (platform === "macos-x64" || platform === "macos-arm64") return [".dmg"];
  throw new Error(`Unsupported release platform: ${platform}`);
}

export function assetName(version, platform, file) {
  return `Borno_${version}_${platform}_${basename(file).replace(/[^A-Za-z0-9._-]/g, ".")}`;
}

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

export async function collectAssets(version, platform) {
  validateVersion(version);
  const extensions = requiredExtensions(platform);
  const files = await walk(join("target", "release", "bundle"));
  // WiX emits its matching symbols in its intermediate directory, not bundle/.
  if (platform === "windows-x64") files.push(...await walk(join("target", "release", "wix")));
  await mkdir("release-assets", { recursive: true });
  if (platform === "windows-x64" || platform === "linux-x64") {
    await mkdir("portable", { recursive: true });
  }
  for (const extension of extensions) {
    const matches = files.filter((file) => file.endsWith(extension));
    if (!matches.length) throw new Error(`Required ${platform} asset missing: ${extension}`);
    const names = new Set();
    for (const file of matches) {
      const name = assetName(version, platform, file);
      if (names.has(name)) throw new Error(`Duplicate release filename: ${name}`);
      names.add(name);
      await copyFile(file, join("release-assets", name));
    }
  }
  if (platform === "windows-x64") {
    await copyFile(join("target", "release", "borno.exe"), join("portable", "borno.exe"));
    await writeFile(join("portable", "README.txt"),
      "Borno Font Preview. Run borno.exe. Requires the Microsoft Edge WebView2 Runtime. Unsigned build.\n");
  } else if (platform === "linux-x64") {
    const appImage = files.find((file) => file.endsWith(".AppImage"));
    await copyFile(appImage, join("portable", basename(appImage)));
    await writeFile(join("portable", "README.txt"),
      "Borno Font Preview. chmod +x *.AppImage, then run it. FUSE may be required; alternatively use --appimage-extract-and-run. Unsigned build.\n");
  }
}

export async function checksums() {
  const names = (await readdir("release-assets")).filter((name) => name !== "SHA256SUMS.txt").sort();
  if (!names.length) throw new Error("No release assets to checksum.");
  const lines = [];
  for (const name of names) {
    const digest = createHash("sha256").update(await readFile(join("release-assets", name))).digest("hex");
    lines.push(`${digest}  ${name}`);
  }
  await writeFile(join("release-assets", "SHA256SUMS.txt"), `${lines.join("\n")}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === "--checksums") await checksums();
  else await collectAssets(process.env.RELEASE_VERSION ?? "", process.env.RELEASE_PLATFORM);
}
