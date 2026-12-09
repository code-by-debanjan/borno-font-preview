<div align="center">

<img src="src-tauri/icons/128x128@2x.png" alt="Borno logo" width="128">

# Borno Font Preview

### Find the right font. See every detail.

A browser and desktop workspace for trying fonts, comparing letterforms, and exploring typography.

**Local fonts · Live editing · Multilingual samples · No system-wide installation**

[Open Borno in your browser](https://code-by-debanjan.github.io/borno-font-preview/) ·
[Desktop user guide](docs/USER_GUIDE.md) ·
[Report an issue](https://github.com/code-by-debanjan/font-tester-web/issues)

</div>

![Borno's Windows desktop app showing editable type, font guides, shadow controls, and OpenType options](docs/evidence/effects-light-windows-webview2.png)

_Real Windows WebView2 screenshot. The preview and controls scroll independently._

---

## Meet Borno

Borno lets you try font files **without installing them on your computer**.
Load a font, type your own words, and see changes immediately. Keep a local
library, compare candidates side by side, or inspect a font at a range of sizes.

Use Borno in your **browser** or as a **desktop application**. Your fonts,
proof text, and settings stay on your device. Everyday use needs no account or
backend server.

| Explore                 | What you can do                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| **Your font library**   | Load TTF, OTF, WOFF, and WOFF2 files; switch between fonts without losing their settings.       |
| **Live Tester**         | Edit text, adjust size and spacing, change colours, and inspect reference guides.               |
| **Compare**             | View two to four fonts in equal-width columns with one shared proof and synchronized scrolling. |
| **Specimen**            | Read your chosen text at eleven sizes, from 12 to 96 px.                                        |
| **Advanced typography** | Explore a variable font's axes and the optional OpenType features it provides.                  |
| **Finishing touches**   | Add an independent text border and shadow, with live colour and opacity controls.               |
| **Language proofing**   | Try ten offline language samples, automatic text direction, and missing-glyph warnings.         |

## Open in your browser

Visit **[Borno Font Preview](https://code-by-debanjan.github.io/borno-font-preview/)**
and select **+ Load font** to choose fonts from your device. Fonts are not
uploaded. Your library and settings are stored in the browser, separately from
the desktop app; clearing site data or browser storage eviction can remove them.
Opening the website requires a connection; offline website access is not configured.

## Download and install the desktop app

### Windows x64

Open the **[v0.1.0 release page](https://github.com/code-by-debanjan/font-tester-web/releases/tag/v0.1.0)**,
expand **Assets**, and choose the package that fits your needs:

| Download                        | Best for                          | What to do                                                  |
| ------------------------------- | --------------------------------- | ----------------------------------------------------------- |
| **`…x64-setup.exe`**            | Most users                        | Run the installer and follow its prompts.                   |
| **`…x64_en-US.msi`**            | Users who need an MSI installer   | Run the installer instead of the EXE. You do not need both. |
| **`…windows-x64_portable.zip`** | Running without a Borno installer | Extract the entire ZIP, then open `borno.exe`.              |

> **Before you start**
>
> - Packages are currently **unsigned**. Windows may show an unknown-publisher
>   warning. Check the download source and checksums before deciding whether to run it.
> - Borno uses **Microsoft Edge WebView2**. The installer can obtain the runtime
>   when needed; first-time setup may therefore need internet access. Portable
>   builds need the runtime already installed.
> - Portable means no Borno installation step, **not** that library data lives
>   beside the executable. Borno still saves in your operating system's app-data location.

**Other release files:** source `.zip` / `.tar.gz` archives are for developers;
`.wixpdb` contains installer debugging metadata, not an app to launch.
`SHA256SUMS.txt` lets you verify your downloads.

### Linux and macOS

Linux x64 `.deb`, `.rpm`, `.AppImage`, and portable `.tar.gz` packages built
successfully, but **are not attached to v0.1.0 yet**. Linux native visual, input,
and accessibility checks remain pending. No macOS installer is published.

## Your first preview in a minute

1. **Open Borno** in your browser or desktop app and click **+ Load font**.
2. **Select one or more font files.** Supported formats: `.ttf`, `.otf`, `.woff`, `.woff2`.
3. In **Tester**, **type or paste your own text** into the large preview.
4. Use **Controls** on the right to adjust size, spacing, colours, or effects.
5. Click another font's chip along the top to switch. Borno remembers each font's
   text and settings automatically.

**Next:** load a second font and open **Compare**, or open **Specimen** to check
readability at different sizes.

> Sample buttons **replace** your current text. Copy anything you want to keep
> before choosing a sample.

[Read the desktop user guide →](docs/USER_GUIDE.md)

## A closer look

### Shape the type, not just the text

Adjust the font's weight or width when it supports variable axes. Try ligatures,
small capitals, and other available OpenType options. Add a border or shadow
without changing the text's fill colour.

![Bold Latin text with a translucent red border, a dark preview background, and reference guides](docs/evidence/effects-windows-webview2.png)

_Font controls are conditional: static fonts have no axis sliders, and feature
switches depend on the font's contents._

### Work across languages

Built-in samples cover English, Spanish, Bengali, Hindi, Chinese, Arabic,
Japanese, Russian, Greek, and Tamil. Direction follows the first strong letter
in your text; unsupported characters produce a fallback warning.

![Bengali proof text rendered with a fine red border in the Windows desktop app](docs/evidence/effects-bengali-windows-webview2.png)

_A sample does not guarantee coverage. Choose a font that supports the script
you want to inspect._

## Your work stays local

- **Automatic saving:** library fonts, per-font text, typography, language hints,
  effects, and app preferences are saved locally.
- **No font installation:** loading a file does not install it for other apps.
- **No telemetry or ads:** the desktop app works offline after setup. The website
  requires a connection to open.
- **Clear cache safely:** Settings → **Clear cache** removes decoded temporary
  font data, not your library or saved settings.
- **Remove deliberately:** deleting a font from the library also deletes its
  saved proof and settings. It does **not** delete your original file on disk.

The [desktop saving and local data guide](docs/USER_GUIDE.md#saving-and-local-data)
explains desktop storage. Browser storage is separate and subject to browser
quotas and site-data clearing.

## Know the current limits

- Font collections (`.ttc`) are not supported. Original and decoded fonts are
  limited to **64 MiB** each.
- Comparison text is separate from Tester text. Compare selections and text are
  temporary; border and shadow apply to **Tester**, not Compare or Specimen.
- The glyph-grid action is an **ASCII text preset**, not a full glyph browser.
  Export, favourites, recents, and a full glyph browser are not included.
- Guide lines reference the **first text line**. Arbitrary variable axes can
  affect glyph metrics beyond the guide measurement's current weight support.
- Windows native rendering and restart persistence have been checked.
  macOS/Linux native qualification and broader manual IME and assistive-technology
  testing are still pending.

## Help and documentation

| Looking for…                             | Start here                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------- |
| Installation, controls, and common fixes | [User guide](docs/USER_GUIDE.md)                                            |
| A bug report or feature request          | [GitHub issues](https://github.com/code-by-debanjan/font-tester-web/issues) |
| Architecture and implementation details  | [Technical guide](docs/borno-technical-guide-tauri.md)                      |
| Delivery scope and validation records    | [Roadmap](docs/borno-roadmap.md)                                            |
| Design conventions                       | [Design](docs/DESIGN.md)                                                    |
| Project licence                          | [MIT licence](LICENSE)                                                      |

Font files have their own licences. Previewing a font does not grant permission
to redistribute or embed it. Bundled interface-font credits are in **Settings**.

---

## For developers

Borno uses **Tauri 2 + React + TypeScript**, with a pure-Rust font core compiled
to WebAssembly, native SQLite persistence, and browser IndexedDB storage.

<details>
<summary><strong>Set up, run, and test locally</strong></summary>

Install Node.js 24+, Rust stable, the `wasm32-unknown-unknown` target, and the
[Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS.
Windows requires MSVC C++ build tools and WebView2. Release CI pins Rust 1.93.1.

```sh
npm ci
rustup target add wasm32-unknown-unknown
npm run tauri dev
```

The local `wasm-pack` dependency generates bindings before development and builds.
Do not edit or commit generated bindings.

```sh
npm run wasm:build
npm test
node --test scripts/release.test.mjs
npm run test:e2e
cargo test --workspace
npm run build
npm run tauri build -- --debug --no-bundle
```

If Playwright's browser is missing, run `npx playwright install chromium`.
For a local browser version, run `npm run dev` and open the URL printed by
Vite (normally `http://localhost:1420`). To test the production build, run
`npm run build`, then `npm run preview` and open its printed URL. The browser
version uses a browser file picker and IndexedDB; it does not upload fonts.
Browser data is separate from the desktop library, may be limited by storage
quotas, and can be lost when site data is cleared or evicted. Wait for changes
to save before closing the tab. Offline access to the site itself is not
configured. Use `npm run tauri build` for platform installers.

On Windows and macOS, the [PowerShell helpers](powershell-scripts) check the
local prerequisites, launch the desktop app, or validate and package a release.
macOS requires [PowerShell 7](https://learn.microsoft.com/powershell/scripting/install/installing-powershell-on-macos)
and Xcode command line tools. Run these commands from PowerShell (`pwsh` on macOS):

```powershell
.\powershell-scripts\prerequisites.ps1
.\powershell-scripts\run-app.ps1
.\powershell-scripts\build-app.ps1 -Version 0.2.0
```

If the Tauri CLI or `wasm-pack` dependency is missing, the prerequisite helper
automatically runs `npm ci` from the repository root, then checks again. This
requires registry access and replaces any existing `node_modules` installation
using the lockfile. Installation failures stop the helper with an error.

The build helper updates the npm, Tauri, and native Cargo versions in your
working tree and runs release-script, frontend, and Rust tests. On Windows it
creates EXE/MSI installers, WiX symbols, and a portable ZIP; on macOS it creates
a DMG for the active Rust host architecture (Apple Silicon or Intel). Packages
and SHA-256 checksums are saved in `release-assets`. macOS builds are unsigned,
not notarized, and have not yet passed native acceptance testing. The helper does
not commit, tag, or publish. Omit `-Version` to be prompted. Rebuilding replaces
matching same-version packages for the current platform and regenerates checksums;
other versions and platforms are preserved. Existing `portable` files are
untouched. Only freshly built packages and WiX symbols are collected; conflicting
same-version filenames must be moved manually.
Leave `CARGO_TARGET_DIR` unset so the collector uses the workspace target directory.
Keep the tracked `scripts` folder intact: the helper checks for its versioning,
release tests, and asset collector before starting setup or compilation.
Run `.\scripts\windows-build.test.ps1` to exercise repeat packaging and
stale-output protection with isolated build stubs.

The manual [Windows CI workflow](.github/workflows/ci-windows.yml) runs the same
build helper and uploads packages as a 14-day Actions artifact without publishing
a release. Run **Actions → CI (Windows) → Run workflow** and enter a version.
The existing cross-platform release workflow remains separate and unchanged.

</details>

<details>
<summary><strong>Deploy the browser version to GitHub Pages</strong></summary>

In the repository's **Settings → Pages**, set the source to **GitHub Actions**.
After the workflow is on the default branch, open **Actions → Deploy Github
Pages → Run workflow**, select the branch, and start it. The workflow only runs
when manually started; it builds and tests the site before deploying it. The
deployment URL is shown in the workflow run's `github-pages` environment.

The browser tab reuses the desktop app's Borno icon. Vite bundles it with the
site and adjusts its URL for the GitHub Pages repository path.

The site uses its own browser storage, separate from the desktop app and local
development sites. Clearing site data can remove saved fonts and settings.

</details>

<details>
<summary><strong>Check the real Windows webview</strong></summary>

Browser tests mock native IPC; they do not qualify OS webviews.
[The native acceptance helper](scripts/check-font-webview.mjs) checks the real
picker, binary reads, FontFaces, WOFF cache, SQLite, effects, and restart behavior.

1. Build with `npm run tauri build -- --debug --no-bundle --config scripts/native-validation.json`.
2. Launch the debug executable with
   `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9223`.
3. Set `BORNO_PID` to that exact process ID and run
   `node scripts/check-font-webview.mjs` against a fresh validation profile.
4. Close normally and relaunch the same binary. Set `BORNO_NATIVE_RESTORE=1`,
   update `BORNO_PID`, and run the helper again.

The helper requires the isolated `com.borno.fontpreview.validation` identity.
It retains fixture records for the restart pass and refuses the normal app
identity. [Picker automation](scripts/select-font.ps1) targets only the selected
process's dialog. Never enable remote debugging for everyday use.

</details>

<details>
<summary><strong>Publish a versioned release</strong></summary>

The [release workflow](.github/workflows/release.yml) is **manual only**.
Ordinary pushes, tags, and pull requests do not start Actions.

In GitHub, choose **Actions → Build and publish release → Run workflow**.
Enter a unique `MAJOR.MINOR.PATCH` version without `v`; MSI limits major/minor
to 255 and patch to 65535. Prerelease suffixes are not accepted.

The workflow synchronizes npm, Tauri, and native Cargo versions, creates a
versioned source tag without changing `main`, and tests/builds Windows x64 and
Linux x64. After both builds pass, it publishes installers, portable archives,
WiX symbols, exact tagged sources, and SHA-256 checksums. Packages are unsigned;
no signing or updater secrets are configured.

```sh
gh workflow run release.yml -f version=0.2.0
```

A failed build leaves its reserved tag. For a transient failure, re-run the failed
jobs; to release a corrected source revision, use a new version rather than moving
a published tag. GitHub Actions billing/spending limits must allow the publish job.
For v0.1.0, that job was blocked; Windows assets and sources were published via
the CLI, and Linux upload was deferred.

</details>
