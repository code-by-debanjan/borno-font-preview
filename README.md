# Borno Font Preview

Offline desktop font proofing with Tauri 2, React, TypeScript and a pure Rust
`borno-core` crate compiled to WebAssembly.

## Development

Install Node.js 24+, Rust stable, the `wasm32-unknown-unknown` Rust target, and
the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS.
On Windows this includes MSVC C++ build tools and WebView2.

```sh
npm ci
npm run tauri dev
```

`wasm-pack` is a pinned local development dependency. WASM bindings are generated
before development and production builds; do not edit or commit generated files.

```sh
npm run build
cargo test -p borno-core
npm test
npm run test:e2e
npm run tauri build -- --no-bundle
```

For Windows-only native smoke checks, launch the debug executable with
`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9223`, then run
`node scripts/check-webview.mjs`. This connects to the real WebView2 instance,
not Playwright's Chromium. Do not enable remote debugging for normal use.
Install Playwright's browser with `npx playwright install chromium` if it is
missing. The native smoke script checks all shell routes and live theme changes.
`scripts/check-font-webview.mjs` additionally exercises the real Windows picker
using scoped UI Automation/Win32 messages. Set `BORNO_PID` to the exact Borno
process ID. It checks TTF/OTF rendering, invalid/unsupported inputs and denial of
unselected paths. This helper targets only that process's "Load a font" dialog.

## Font loading (scenario 1)

Scenario 3 adds WOFF/WOFF2 rendering and Rust decoding for metadata, cached by
SHA-256 in app-data. A cache hit logs only a generic diagnostic (no text/bytes).
Compressed and decoded fonts are limited to 64 MiB; malformed containers return
an explicit error. TTC collections remain unsupported.

Choose **Load font** in the desktop app. TTF and OTF are detected by their bytes,
not extensions; WOFF/WOFF2 and TTC show explicit not-yet-supported messages.
Files are never installed system-wide. The current single-font session is
replaced only after successful registration; cancel/error leaves it intact.
Multi-font persistence is deferred to scenario 5.

The webview has no general filesystem permission. Native reads are limited to
canonical paths returned by the picker in this session and capped at 64 MiB.
Font bytes cross IPC as binary, not a JSON array. Browser-only development
explains that the native picker requires the desktop app.

## Display Box (scenario 2)

Type or paste into the native textarea. Controls update font size (8–200 px),
line height (0.80–3.00), letter spacing (-5–20 px), alignment and both colours.
The Display Box's Light/Dark buttons select its own foreground/background presets
without changing app chrome; choosing a preset replaces custom box colours.
Changing app chrome preserves the box's colours and guide-line colour.

Cap height, x-height, baseline and descender guides are measured from the loaded
font through canvas and drawn behind the first text line. They follow size,
line-height and scrolling. All loaded-font text styles come from
`useDisplayStyle()` inside the isolated `DisplayBox/` component folder.
Text/settings survive screen navigation in this session and are keyed by content
hash; disk persistence is not implemented until scenario 5.

The Info tab currently shows file/format only. Parsed metadata, samples,
multi-font comparison, variable axes, border and shadow are deliberately deferred
to their roadmap scenarios.

The Windows native font smoke script also checks the Display Box and captures
[the current native UI](docs/evidence/tester-windows-webview2.png).

## Delivery scope

Implementing M0 (S-A, S-B, S-C) and M1 (scenarios 0–2), in that order, with a
separate validated commit and push per scenario. See [roadmap](docs/borno-roadmap.md),
[technical guide](docs/borno-technical-guide-tauri.md) and [design](docs/DESIGN.md).
The referenced HTML mockup was not supplied; the design document is the visual
baseline.

**CI is intentionally not configured.** Scenario commits use `[skip ci]`; do not
add or enable GitHub Actions until explicitly requested. Local tests/builds remain
required. macOS/Linux native checks are pending until those hosts are available.