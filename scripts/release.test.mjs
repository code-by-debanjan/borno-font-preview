import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { validateVersion, replacePackageVersion, setVersion } from "./release-version.mjs";
import { requiredExtensions, collectAssets, checksums, assetName } from "./release-assets.mjs";

test("accepts only MSI-compatible release versions", () => {
  for (const version of ["0.1.0", "1.2.3", "255.255.65535"]) assert.equal(validateVersion(version), version);
  for (const version of ["", "v1.0.0", "1.0", "01.0.0", "1.0.0-beta", "256.0.0", "0.256.0", "0.0.65536", "1.0.0\n", "$(echo x)"])
    assert.throws(() => validateVersion(version));
});

test("updates exactly the app lock entry, preserving dependency versions", () => {
  const lock = '[[package]]\nname = "borno"\nversion = "0.1.0"\n\n[[package]]\nname = "borno-core"\nversion = "0.1.0"\n';
  assert.equal(replacePackageVersion(lock, "borno", "1.2.3"), lock.replace('version = "0.1.0"', 'version = "1.2.3"'));
  assert.throws(() => replacePackageVersion("", "borno", "1.2.3"));
  assert.throws(() => replacePackageVersion(lock + lock, "borno", "1.2.3"));
});

test("requires every requested installer format, including real WiX symbols", () => {
  assert.deepEqual(requiredExtensions("windows-x64"), [".exe", ".msi", ".wixpdb"]);
  assert.deepEqual(requiredExtensions("linux-x64"), [".deb", ".rpm", ".AppImage"]);
  assert.deepEqual(requiredExtensions("macos-arm64"), [".dmg"]);
  assert.deepEqual(requiredExtensions("macos-x64"), [".dmg"]);
  assert.throws(() => requiredExtensions("macos"));
  assert.equal(assetName("0.1.0", "windows-x64", "Borno Font Preview.msi"),
    "Borno_0.1.0_windows-x64_Borno.Font.Preview.msi");
});

async function inFixture(run) {
  const original = process.cwd();
  const directory = await mkdtemp(join(tmpdir(), "borno-release-test-"));
  try {
    process.chdir(directory);
    await run();
  } finally {
    process.chdir(original);
    await rm(directory, { recursive: true });
  }
}

const hasBuildTestShell = process.platform === "win32" ||
  (process.platform === "darwin" && spawnSync("pwsh", ["-NoProfile", "-Command", "exit 0"]).status === 0);

test("build fails before setup or compilation when a release script is missing",
  { skip: !hasBuildTestShell }, async () => {
    const helper = await readFile(new URL("../powershell-scripts/build-app.ps1", import.meta.url), "utf8");
    for (const missing of ["release-version.mjs", "release.test.mjs", "release-assets.mjs"]) {
      await inFixture(async () => {
        await mkdir("powershell-scripts");
        await mkdir("scripts");
        await writeFile("powershell-scripts/build-app.ps1", helper);
        for (const name of ["release-version.mjs", "release.test.mjs", "release-assets.mjs"]) {
          if (name !== missing) await writeFile(join("scripts", name), "");
        }
        const shell = process.platform === "win32" ? "powershell.exe" : "pwsh";
        const result = spawnSync(shell,
          ["-NoProfile", "-NonInteractive", "-File", join("powershell-scripts", "build-app.ps1"), "-Version", "1.2.3"],
          { encoding: "utf8", timeout: 30_000 });
        assert.ifError(result.error);
        assert.equal(result.status, 1, result.stdout + result.stderr);
        const message = result.stderr.replace(/\s+/g, " ");
        assert.ok(message.includes(`Required build script is missing: ${join(process.cwd(), "scripts", missing)}.`),
          result.stderr);
        assert.match(message, /Restore the repository's scripts folder before building/);
        assert.deepEqual((await readdir(".")).sort(), ["powershell-scripts", "scripts"]);
      });
    }
  });

  test("collects macOS DMGs for both architectures without a portable archive", async () => {
    await inFixture(async () => {
      await mkdir("target/release/bundle", { recursive: true });
      await assert.rejects(collectAssets("1.2.3", "macos-arm64"), /Required macos-arm64 asset missing: \.dmg/);
      await writeFile("target/release/bundle/Borno_1.2.3_aarch64.dmg", "disk image");
      await collectAssets("1.2.3", "macos-arm64");
      await rm("target/release/bundle/Borno_1.2.3_aarch64.dmg");
      await writeFile("target/release/bundle/Borno_1.2.3_x64.dmg", "intel disk image");
      await collectAssets("1.2.3", "macos-x64");
      assert.deepEqual((await readdir("release-assets")).sort(), [
        "Borno_1.2.3_macos-arm64_Borno_1.2.3_aarch64.dmg",
        "Borno_1.2.3_macos-x64_Borno_1.2.3_x64.dmg",
      ]);
      assert.equal(await readFile("release-assets/Borno_1.2.3_macos-arm64_Borno_1.2.3_aarch64.dmg", "utf8"), "disk image");
      await assert.rejects(readdir("portable"), { code: "ENOENT" });
      await checksums();
      assert.equal((await readFile("release-assets/SHA256SUMS.txt", "utf8")).trim().split("\n").length, 2);
    });
  });

test("synchronizes all application version manifests before tagging", async () => {
  await inFixture(async () => {
    await mkdir("src-tauri");
    await writeFile("package.json", '{"version":"0.1.0"}');
    await writeFile("package-lock.json", '{"version":"0.1.0","packages":{"":{"version":"0.1.0"}}}');
    await writeFile("src-tauri/tauri.conf.json", '{"version":"0.1.0"}');
    await writeFile("src-tauri/Cargo.toml", '[package]\nname = "borno"\nversion = "0.1.0"\n');
    await writeFile("Cargo.lock", '[[package]]\nname = "borno"\nversion = "0.1.0"\n');
    await setVersion("1.2.3");
    for (const file of ["package.json", "package-lock.json", "src-tauri/tauri.conf.json"])
      assert.equal(JSON.parse(await readFile(file, "utf8")).version, "1.2.3");
    assert.equal(JSON.parse(await readFile("package-lock.json", "utf8")).packages[""].version, "1.2.3");
    for (const file of ["Cargo.lock", "src-tauri/Cargo.toml"])
      assert.match(await readFile(file, "utf8"), /version = "1.2.3"/);
  });
});

test("collects real platform paths, fails missing WiX symbols, and hashes final assets", async () => {
  await inFixture(async () => {
    await mkdir("target/release/bundle", { recursive: true });
    await mkdir("target/release/wix/x64", { recursive: true });
    for (const file of ["setup.exe", "setup.msi", "app.deb", "app.rpm", "app.AppImage"])
      await writeFile(join("target/release/bundle", file), "package content");
    await writeFile("target/release/borno.exe", "application content");
    await assert.rejects(collectAssets("1.2.3", "windows-x64"), /wixpdb/);
    await writeFile("target/release/wix/x64/output.wixpdb", "symbols");
    await collectAssets("1.2.3", "windows-x64");
    await collectAssets("1.2.3", "linux-x64");
    assert.equal((await readdir("release-assets")).length, 6);
    assert.equal(await readFile("portable/borno.exe", "utf8"), "application content");
    await checksums();
    const lines = (await readFile("release-assets/SHA256SUMS.txt", "utf8")).trim().split("\n");
    assert.equal(lines.length, 6);
    for (const line of lines) assert.match(line, /^[a-f0-9]{64}  Borno_1\.2\.3_/);
  });
});
