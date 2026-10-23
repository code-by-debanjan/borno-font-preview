# Borno Font Preview

Offline desktop font proofing with Tauri 2, React, TypeScript and a pure Rust
`borno-core` crate compiled to WebAssembly. Fonts stay local and are never
installed system-wide.

## Development

Install Node.js 24+, Rust stable, the `wasm32-unknown-unknown` Rust target, and
the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS.
Windows requires MSVC C++ build tools and WebView2.

```sh
npm ci
npm run tauri dev
```

`wasm-pack` is a local development dependency. Builds regenerate WASM bindings;
do not edit or commit generated files.

```sh
npm test
npm run test:e2e
cargo test --workspace
npm run build
npm run tauri build -- --debug --no-bundle
```

Install Playwright's browser with `npx playwright install chromium` if missing.
Browser-only development explains that file selection needs the desktop app.

## Features

- **Font library:** multi-file TTF, OTF, WOFF and WOFF2 import, content-hash
  deduplication, active font chips and self-rendering Home cards. TTC collections
  are explicitly unsupported.
- **Persistent and offline:** SQLite stores original bytes, metadata, per-font
  text/language/typography/effects and app preferences. Restoring re-registers
  FontFaces; normal close waits for pending saves. Errors are visible rather
  than silently discarding changes.
- **Tester:** native editable textarea, wrapping and scrolling, size 8-200px,
  line height 0.8-3, spacing -5-20px, alignment and independent foreground/background.
  The Display Box theme is separate from app chrome; its presets replace custom
  box colours. The control panel scrolls independently of the editor.
- **Guides:** cap height, x-height, baseline and descender behind the first line,
  following scrolling and typography changes. Table metrics are used only when
  within 1px of measured engine metrics. Canvas follows variable weight; other
  arbitrary variation axes are applied to text, but cannot be configured on
  Canvas 2D for guide measurement.
- **Metadata:** parsed names, styles, version, designer/manufacturer, units per em,
  glyph count, variable axes, embedding flags, cmap coverage and OpenType tags.
- **Language proofing:** ten bundled sample languages, reset, Lorem Ipsum and
  ASCII grid. Samples replace text. First-strong-letter direction handles bidi;
  missing-glyph warnings explain fallback and can be dismissed for the current text.
- **Compare:** select two to four fonts, edit one shared proof, and scroll
  equal-width columns together.
- **Specimen:** active per-font proof at eleven sizes from 12 to 96px.
- **Advanced type:** bounded fvar sliders and optional OpenType switches for
  features actually present in the font. Unmodified script-shaping features keep
  browser defaults. Axis values and explicit feature choices persist per font.
- **Border and shadow:** independent switches with conditional colour/slider
  controls. Stroke is bounded to 0-12px with independent opacity. Shadow blur
  and distance are 0-40px, opacity 0-1, angle 0-360 degrees (0 points right,
  clockwise positive). Layered duplicates paint shadow, stroke, then fill behind
  the real textarea; duplicates are aria-hidden. Native caret/selection remain
  on the input. Both disabled restores ordinary textarea rendering.
- **Removal and cache:** delete fonts from chips by hover/focus or Delete.
  Original bytes, settings, decoded cache and FontFace are removed together.
  Clearing decoded cache in Settings retains the library and settings.

All text-layer typography is centralized in
[useDisplayStyle](src/screens/tester/components/DisplayBox/useDisplayStyle.ts).
Layers mirror textarea content width, language, direction and scroll offsets.
Painting behind fill does not change the centered geometry of a stroke; thick
strokes can still grow into counters from their boundaries.

## Local data and permissions

The webview has no general filesystem permission. Native font reads require a
canonical path selected through the native picker in that session. Original and
decoded font sizes are limited to 64 MiB. Reads cross IPC as binary buffers.
Malformed fonts return explicit errors.

WOFF/WOFF2 metadata decoding uses pinned pure-Rust `wuff`; decoded SFNT is cached
by SHA-256 under app-data. Cache-hit diagnostics contain no font bytes or user
text. Originals and metadata live in the app-data SQLite database.

## Windows native acceptance

The browser suite uses mocked IPC and does not qualify native webviews.
[The native acceptance helper](scripts/check-font-webview.mjs) exercises the
actual picker, binary reads, FontFaces, WOFF cache, SQLite and layered effects.
It refuses to run against the normal application identity.

1. Build with `npm run tauri build -- --debug --no-bundle --config scripts/native-validation.json`.
2. Launch the resulting debug executable with
   `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9223`.
3. Set `BORNO_PID` to that exact process ID, then run
   `node scripts/check-font-webview.mjs` against a fresh validation profile.
4. Close the app normally and relaunch the same binary. Set
   `BORNO_NATIVE_RESTORE=1` and the new `BORNO_PID`, then run the helper again.

The validation identifier is `com.borno.fontpreview.validation`; its profile is
separate from normal app data. The helper deliberately retains test records for
the restart pass. Do not point it at a normal library or enable remote debugging
for normal use. [Picker automation](scripts/select-font.ps1) targets only that
process's "Load a font" dialog.

Committed Windows screenshots include
[Latin effects](docs/evidence/effects-windows-webview2.png),
[light-background shadow](docs/evidence/effects-light-windows-webview2.png),
[Arabic](docs/evidence/effects-arabic-windows-webview2.png) and
[Bengali](docs/evidence/effects-bengali-windows-webview2.png).
macOS/WKWebView and Linux/WebKitGTK visual qualification, manual IME and
assistive-technology checks remain pending.

## Delivery scope

M0-M5: scenarios 0-10, 14 and 15, each validated, committed and pushed separately.
Scenarios 11-13 remain excluded by the roadmap. See the
[implementation record](docs/borno-roadmap.md), [technical guide](docs/borno-technical-guide-tauri.md)
and [design](docs/DESIGN.md). The referenced HTML mockup was not supplied;
the design document is the visual baseline.

## Manual releases

[Release workflow](.github/workflows/release.yml) runs **only** via Actions →
Build and publish release → Run workflow. Ordinary pushes, tags and pull requests
do not start Actions. Enter a unique `MAJOR.MINOR.PATCH` version without `v`.
MSI limits major/minor to 255 and patch to 65535; prereleases are not accepted.

The workflow synchronizes npm, Tauri and native Cargo versions, reserves a
`vVERSION` source tag (without changing main), and tests/builds Windows x64 and
Linux x64. Only after both builds pass does it publish a GitHub Release with:

- Windows NSIS `.exe`, WiX `.msi`, matching `.wixpdb` installer debug symbols,
  and a portable `.zip` (WebView2 required).
- Linux `.deb`, `.rpm`, `.AppImage` and a portable `.tar.gz` containing the
  AppImage. Linux native visual/IME qualification remains pending.
- Exact tagged source `.zip` and `.tar.gz` archives and `SHA256SUMS.txt`.

Packages are unsigned. `.wixpdb` is WiX installer metadata, not an application
or Rust debugging executable. No signing or updater secrets are required.
The version tag remains if a build fails; fix the failure and **re-run failed
jobs** in that run rather than dispatching the same version again. To publish a
new source revision, use a new version.

CLI alternative: `gh workflow run release.yml -f version=0.1.0`.
Local release-helper tests: `node --test scripts/release.test.mjs`.
