# Borno Font Preview — Build Roadmap (Tauri + Rust)

> Companion to `borno-technical-guide-tauri.md`. Each scenario below is a self-contained work package: what it builds on, what to build on the Rust side and the frontend side, acceptance criteria, tests and definition of done. Build them **in order**. Each assumes the previous ones are done and working.
>
> **Scope:** Scenarios 0–10, 14 and 15. Scenarios 11 (desktop platform pass), 12 (About dialog) and 13 (glyph browser, export, recents) are intentionally removed from this build. Numbering is kept so it still matches the original scenarios document.
>
> Visual design is defined by `borno-ui-design.html` and §11 of the technical guide. Where a scenario mentions a UI element without describing its look, follow those rather than inventing a new treatment.

---

## Implementation record

**Release automation update:** explicitly requested after M0-M5 delivery.
The manual-only `release.yml` workflow accepts a version, builds Windows x64 and
Linux x64 packages, then publishes a GitHub Release after both builds pass.
Push/PR/tag triggers remain disabled. Earlier "CI disabled" notes below record
the original implementation phase, not the current manual release capability.

Continuation: M2–M5 (3–10, 14, 15) use the same validate/commit/push process,
without CI. Scenarios 11–13 remain outside the approved build.

| Continuation | Result |
|---|---|
| 3 | WOFF/WOFF2 render from original bytes; bounded Rust SFNT decoding with typed errors, native hash-keyed cache and cache-hit diagnostics. Rust and four-format browser checks pass. |
| 4 | Rust ttf-parser metadata, Unicode/Mac Roman names, cmap coverage, fvar axes, GSUB/GPOS tags, embedding notice and Info tab. Guides use table metrics within 1px of canvas measurements, otherwise engine values. Static/variable/designer and script tests pass. |
| 5 | Multi-file native picker, content deduplication, active chips and self-rendering library grid. SQLite stores original bytes/metadata and per-font text/settings. Restore re-registers faces; close waits for pending writes and surfaces failures. Three-font browser restart/isolation and SQLite reopen tests pass. |
| 6 | Hover/focus/Delete-key removal; native cache deletion and SQLite settings cascade; safe selection fallback and FontFace unregister. Pending saves are excluded during deletion. Non-active deletion preserves active scroll/text. Clear cache removes only decoded data, retaining library originals/settings. Deletion/restart tests pass. |
| 7 | Ten offline sample languages, reset/Lorem/glyph-grid actions, replace convention and persisted per-font language hints. Default sample language and app theme persist in SQLite preferences. JSON lives under `src/data/sample_texts` rather than public so Vite can inline it without fetches; public SOURCES.md retains attribution. Click-time zero-request test passes. |
| 8 | First-strong-letter direction follows input, including mixed bidi text. Cmap-backed unique missing-codepoint warning ignores whitespace/control/default-ignorable characters; dismissal is scoped to the exact text/font and Escape is supported. Arabic/Bengali matched-font and Latin-only warning tests pass. |
| 9 | Compare selects 2–4 loaded fonts, one shared text input and equal-width columns in a shared scrolling container. Specimen renders active per-font text/language/settings across an 11-step 12–96px waterfall. Three-font families, widths, scroll alignment and exact ladder sizes verified. |
| 10 | Bounded fvar sliders and parsed optional OpenType pill switches produce centralized variation/feature CSS, persisted per font. Common features default on; unmodified script-shaping features retain engine defaults. Optional alternates default off. Static fonts omit the axis section. CSS bounds, switching and restart verified; final cross-platform visual shaping checks remain pending. |
| 14 | Option B layered stroke/fill behind a real textarea; duplicates are aria-hidden and share centralized typography, direction, language, measured textarea width and scroll offsets. Conditional border controls (0–12px/0–1 alpha), per-font persistence and disabled baseline verified. Native Windows visual pass and macOS/Linux qualification tracked separately. |
| 15 | Independent shadow back layer below border and fill. Conditional colour/blur/distance/opacity/angle controls, documented clockwise convention, bounded CSS math, exact cardinal-angle tests and per-font restart verified. Real-webview visual/IME qualification remains required as noted below. |

Requested delivery: **Phase 0 = M0**, **Phase A = M1 (scenarios 0–2)**.
Each scenario is validated locally, committed with `[skip ci]`, and pushed before
the next begins. CI implementation is explicitly deferred; no workflows are added.

| Work package | Local result | Remaining platform checks |
|---|---|---|
| S-A | Windows debug native build, core unit test, Vite/TypeScript build passed. Real WebView2 155.0.4283.62 button returned `WASM: 2 + 3 = 5 \| Tauri native command ready`. | macOS, Linux |
| S-B | Selected `wuff` 0.2.9 (MIT, pure Rust, Rust 1.85+). Native tests and actual WASM execution decode Noto Sans WOFF/WOFF2 to valid SFNT directories (15/16 tables). | macOS, Linux |
| S-C | Real Windows WebView2 comparison captured and inspected: 12 cases per technique, five locally loaded font families, 12px opaque/translucent strokes, variable weight, Bengali, Arabic, wrapping. | macOS/WKWebView and Linux/WebKitGTK screenshots and final Option A qualification |
| 0 | Offline shell, five rail routes, theme switch, reusable chip/switch/segments, locally bundled Fraunces/Inter/Plex Mono with Settings credits. Two unit and two browser tests pass; real WebView2 navigation/theme and native debug build pass. | macOS, Linux |
| 1 | Native picker and selected-path-only binary reads, WASM sniffing, SHA-256 family keys, FontFace registration/cleanup, visible errors. Seven Rust, nine frontend and eleven browser tests pass. Real Windows picker successfully loaded TTF and OTF; non-font/WOFF2 errors and unselected-path denial verified in WebView2. | macOS, Linux |
| 2 | Editable scrolling Display Box; size, line height, spacing, alignment and separate colours; independent box theme; measured SVG guide lines; fixed Controls/Info panel. Eighteen frontend and fifteen browser tests pass. Native Windows controls/scrolling/themes/guides passed; screenshot captured. | macOS, Linux; broader manual IME/clipboard matrix |

The HTML mockup referenced by these docs was not supplied. `DESIGN.md` is the
available visual baseline. Native-webview checks are not inferred from browser
tests.

### M0-M5 completion validation

All in-scope scenarios (0-10, 14, 15) are implemented, locally validated, committed
and pushed separately. Scenarios 11-13 are still excluded, not implicitly added.
CI is still disabled: no Actions workflows or runs were created.

- Frontend: 26 unit tests and 35 Playwright tests. Browser coverage includes
  Latin, Bengali, Arabic, and small matched Devanagari/CJK proof fixtures.
  The two latter fixtures do not claim coverage of entire language samples.
- Rust: 8 core and 4 native tests. TypeScript, production Vite/WASM assets and a
  Windows Tauri debug executable build successfully.
- Real Windows WebView2: native multi-font picker, binary reads, metadata,
  WOFF2/SFNT cache, loaded FontFaces, restricted-path rejection, per-font axes,
  layered border/shadow, wrapped scroll synchronization and text editing pass.
  Normal close exits after queued saves. A fresh process restores five stored
  fonts, text and advanced settings from SQLite. Validation uses the isolated
  `com.borno.fontpreview.validation` identity, never a normal user's library.
- Native screenshots were captured and inspected:
  [Latin](evidence/effects-windows-webview2.png),
  [visible shadow on light](evidence/effects-light-windows-webview2.png),
  [Arabic](evidence/effects-arabic-windows-webview2.png) and
  [Bengali](evidence/effects-bengali-windows-webview2.png).
  Fill remains on top; translucency and shadow are visible. Arabic joins and
  wrapping remain intact on this runtime.
- Long advanced controls scroll independently of the Tester stage with fixed
  tabs and topbar. Disabling both effects restores the pre-effect textarea DOM
  and inline typography output.
- Remaining qualification: macOS/WKWebView, Linux/WebKitGTK, native IME,
  assistive technologies, broader script/decoder corpus and packaging/signing.
  Other arbitrary variable axes affect text CSS, but Canvas 2D guide measurement
  can follow weight only; do not claim exact arbitrary-axis guide calibration.

### S-B decoder decision

Use [`wuff` 0.2.9](https://crates.io/crates/wuff/0.2.9), pinned for repeatability,
with default Brotli/zlib features. Latest release at evaluation: 2026-09-01.
It is pure Rust and does not require the reference C++ decoder. The spike is
isolated in `decoder_spike.rs`; Scenario 3 will add the production typed-error,
cache and malformed-container boundary.

[Open issues](https://github.com/nicoburns/wuff/issues) were checked: #6 concerns
an uncommon transformed-hmtx variant, #5 memory usage, #4 error handling, #17 the
upstream CMake conformance harness. These are not blockers for the two fixtures,
but broader malformed/transformed corpus testing and resource limits remain
required before production WOFF decoding. Encoding issues #2/#3 are irrelevant.
No claim of universal decoder conformance is made.

### S-C rendering decision (provisional)

[Windows reference screenshot](evidence/stroke-windows-webview2.png) was captured
in WebView2 155.0.4283.62, not Playwright Chromium. On this runtime the single and
layered variants visually agree: foreground fill is not painted over, translucency
is visible, and joining/wrapping remain intact. Stroke can still grow into small
counters from their boundaries; painting behind the fill does not remove that
geometric property of a centered stroke.

**Do not qualify Option A for release yet.** Its required three-platform check is
not complete. Retain Option B as the conservative fallback for Scenario 14.
Scenario 14 now implements Option B. Scenario 2 uses a native editable textarea and separate SVG guide layer,
with all typography styles in one hook and DOM isolated in `DisplayBox/`, so
either implementation stays local to that folder.

To reproduce on Windows: set `BORNO_SPIKES=1`, run
`npm run tauri build -- --debug --no-bundle`, launch the executable with WebView2
remote debugging on port 9223, then run `node scripts/check-stroke-webview.mjs`.
For macOS/Linux, build the same opt-in page and inspect `/spikes/stroke/index.html`
in the actual native webview; capture the same cases. Normal builds omit this page
and its test fonts. Manual IME/caret checks will also be needed for the final
editable border implementation.

### M0/M1 local acceptance and follow-up checklist

- [x] Native Windows build boots; five routes and chrome theme work.
- [x] Real picker loads a TTF and OTF; magic detection is independent of extension.
- [x] Bad files, unsupported WOFF/WOFF2/TTC, and browser-only use have visible errors.
- [x] File reads reject unselected paths; cancelling or a failed load retains the active font.
- [x] Display Box edits plain text; long paragraphs scroll without truncation.
- [x] Size, line height, spacing, alignment, foreground and background update live.
- [x] Four guides use canvas engine metrics/H/x measurements and follow size/line height/scroll.
- [x] App theme does not change box colours or guide colour; box presets do not change app theme.
- [x] Controls/Info tabs retain fixed width and support keyboard tab navigation.
- [x] Normal bundles exclude the opt-in spike page and its test-font fixtures.
- [x] No CI workflow implementation; all scenario commits use `[skip ci]`.
- [ ] Repeat native build, picker, control, theme and stroke checks on macOS.
- [ ] Repeat native build, picker, control, theme and stroke checks on Linux.
- [ ] Full manual IME/composition, clipboard, and assistive-technology checks on all hosts.
- [ ] Final three-platform stroke decision before Scenario 14.

[Windows Tester reference](evidence/tester-windows-webview2.png) is captured from
the real WebView2 build. The Info panel explicitly defers parsed metadata to
Scenario 4; multi-font persistence and sample presets remain later scenarios.

---

## Roadmap at a Glance

| Milestone | Scenarios | Outcome |
|---|---|---|
| **M0 — Spikes** | S-A, S-B, S-C (no scenario number) | Toolchain proven and the top risks answered before UI work |
| **M1 — Walking skeleton** | 0, 1, 2 | Shell boots, one font loads and renders, Display Box with controls and guide lines |
| **M2 — Formats and metadata** | 3, 4 | WOFF/WOFF2 supported, Info tab shows parsed metadata |
| **M3 — Library** | 5, 6, 7 | Multiple fonts, per-font persistence, delete, sample texts |
| **M4 — Scripts and views** | 8, 9 | RTL and missing-glyph warning, Compare and Specimen screens |
| **M5 — Advanced typography** | 10, 14, 15 | Variable axes, OpenType toggles, text border, text shadow |

| # | Scenario | Builds on | Risk |
|---|---|---|---|
| S-A | Toolchain spike (Tauri + WASM crate) | none | Low |
| S-B | WOFF2 decoder crate check | S-A | Medium |
| S-C | **Text-border webview spike** | S-A | **High** |
| 0 | App shell boots | S-A | Low |
| 1 | Load and render a single TTF/OTF | 0 | Low |
| 2 | Display Box with typography controls | 1 | Medium |
| 3 | WOFF / WOFF2 support | 1, S-B | Medium |
| 4 | Font metadata parsing + Info tab | 1 (3 for decoded fonts) | Low |
| 5 | Multi-font library with per-font persistence | 4 | Low |
| 6 | Delete loaded fonts | 5 | Low |
| 7 | Sample text presets | 2 | Low |
| 8 | RTL/bidi handling + missing-glyph warning | 4, 7 | Medium |
| 9 | Compare screen + Specimen/Waterfall screen | 5 | Low |
| 10 | Variable font axes + OpenType feature toggles | 4 | Medium |
| 14 | Text border (stroke) | 2, S-C | **High** |
| 15 | Text shadow | 2, 14 | Medium |

**Conventions used below**
- **Rust** tasks live in `crates/borno-core` (parsing, no Tauri) or `src-tauri` (native commands).
- **Frontend** tasks live in `src/`.
- Acceptance criteria are Given/When/Then so they double as manual QA or Playwright specs.

---

## M0 — Spikes (do these before Scenario 0 UI work)

### S-A — Toolchain spike

**Goal:** prove the Tauri 2 + Vite + React + WASM crate pipeline works end to end on all three OSes.

**Tasks**
- Scaffold with `create-tauri-app` (TypeScript, React, Vite).
- Create `crates/borno-core` with a trivial `wasm-bindgen` function (for example `add(a, b)`), build with `wasm-pack`, import it in the frontend.
- Add a trivial `src-tauri` command and call it with `invoke()`.
- Run `tauri dev` on Windows, macOS and Linux.

**Done when:** a button in the UI shows the result of the WASM function and the result of the Tauri command, on all three OSes. CI builds all three targets.

**If WASM proves troublesome:** parse via a Tauri command wrapping the same crate (the crate has no Tauri dependency, so either works).

### S-B — WOFF2 decoder check

**Goal:** know before Scenario 3 whether a usable Rust WOFF/WOFF2 decoder exists.

**Tasks**
- Evaluate candidates on crates.io (for example `wuff`): license, last release, open issues, WASM compatibility.
- Decode one `.woff` and one `.woff2` fixture to SFNT and confirm valid magic bytes and a sane table count.

**Done when:** one crate is chosen, or the fallback (native decode via a Tauri command) is chosen and recorded in the repo.

### S-C — Text-border webview spike

Run this at M0, even though the feature is built last (Scenario 14). The result shapes how Scenario 2 is structured. Full details and pass criteria are in **Scenario 14 → Phase 1**. Summary: test `-webkit-text-stroke` + `paint-order: stroke fill` inside the real Tauri webview on Windows, macOS and Linux, and commit screenshots.

---

## M1 — Walking skeleton

### Scenario 0 — App shell boots

**Builds on:** S-A. **Technical guide ref:** §4, §11

**Given** the project is scaffolded with the folder structure from §4
**When** the app is launched on Windows, macOS or Linux
**Then** it shows the persistent left icon rail (wordmark mark, Home/Tester/Compare/Specimen, Settings pinned below a spacer) with empty Home and Tester screens, navigable via the rail
**And** app-level light/dark theming is applied from the §11.3 tokens (this toggle affects chrome only)
**And** no font-loading logic exists yet.

**Rust:** none beyond the S-A scaffold.

**Frontend**
- CSS variables for all color tokens on `:root`, with a `[data-theme="light"]` override.
- Bundle Fraunces, Inter and IBM Plex Mono locally (no network).
- `Rail`, `Chip`, `PillSwitch`, `SegmentedControl` base components.
- Router with Home, Tester, Compare, Specimen, Settings routes.
- Theme toggle that swaps the token set live.

**Tests:** Vitest for the theme store. Playwright: clicking each rail item shows the right screen.

**Definition of done:** `tauri dev` on all three OSes shows the same rail and screens; navigation works; the theme toggle swaps tokens live.

---

### Scenario 1 — Load and render a single TTF/OTF (walking skeleton)

**Builds on:** Scenario 0. **Technical guide ref:** §5.1, §5.2, §5.4

**Given** the app shell from Scenario 0
**When** the user clicks "+ Load Font" and picks a `.ttf` or `.otf` through the native dialog
**Then** the app sniffs the magic bytes to confirm TTF/OTF (not by extension)
**And** registers it with `FontFace` under a unique family key (`sanitizedFileName_contentHash`, not the font's internal name)
**And** renders a hardcoded string (for example the file's display name) in the loaded typeface.

**Given** the user picks a file that is not a recognized font
**Then** the app shows an "unrecognized font format" message instead of crashing. WOFF/WOFF2 are rejected gracefully for now (Scenario 3).

**Rust**
- `borno-core/sniff.rs`: `sniff(bytes) -> FontType`.
- `src-tauri`: `pick_font_files()` and `read_font_file(path)` returning raw binary.

**Frontend**
- `fontApi.ts` wrapping the commands. All loading goes through one `loadFiles(paths)` function so drag-and-drop can be added later.
- `hash.ts` (SHA-256 via `crypto.subtle`), `fontRegistry.ts` (`register`, `unregister`).
- Error surfaces for: unknown format, `FontFace.load()` rejection.

**Tests:** `cargo test` sniffing against known magic-byte fixtures (all five formats plus garbage and empty input). Vitest for family-key generation.

**Definition of done:** one real `.ttf` picked from disk on any one OS renders visibly in its own typeface; a non-font file shows the error.

---

### Scenario 2 — Display Box with typography controls

**Builds on:** Scenario 1. **Technical guide ref:** §7.1, §7.3, §8.5, §11

**Given** a font is loaded
**When** the user types or pastes text into the Display Box
**Then** the text renders live in the loaded font, and the box scrolls (never truncates) for paragraph-length input
**And** four dashed guide lines (cap height, x-height, baseline, descender) are drawn behind the text in the `accent-2` token, each with a small monospace label, recomputed whenever font size changes.

**Given** the Controls tab of the side panel is open (Controls and Info are tabs of one fixed-width panel)
**When** the user adjusts font size, font color, line height, letter spacing or alignment
**Then** the Display Box updates immediately and the guide lines reposition
**And** foreground and background colors are independently selectable via a color picker.

**Given** the Display Box's own toolbar strip
**When** the user taps the Light / Dark segmented control
**Then** only the Display Box flips. App chrome is unaffected, and vice versa.

**Rust:** none required yet. (Guide-line metrics are measured at runtime in this scenario; table metrics arrive in Scenario 4.)

**Frontend**
- **Build the Display Box for the border fallback now (important):**
  - Put the component and its DOM in `screens/tester/components/DisplayBox/`.
  - Drive **all** typography styles from a single `useDisplayStyle()` hook. No typography styles scattered elsewhere.
  - Keep guide lines in their own absolutely positioned SVG layer **behind** the text.
  - This makes Scenario 14's switch to a layered structure (if the spike requires it) a change inside this folder only.
- Guide-line math per technical guide §7.3. Calibrate ascent/descent with `canvas.measureText()` (`fontBoundingBoxAscent/Descent`) and use "H"/"x" `actualBoundingBoxAscent` for cap height and x-height until table metrics exist.
- Controls tab: size, line height, letter spacing, alignment, foreground, background.
- Display Box scope: its own CSS variable scope for light/dark.

**Tests:** Vitest for guide-line math. Playwright: type text, change size, assert computed styles and that guide-line `y` positions change.

**Definition of done:** type arbitrary text, resize it, change spacing and alignment, flip the box's own background independently of the app theme, all live, with guide lines staying correctly positioned.

---

## M2 — Formats and metadata

### Scenario 3 — WOFF / WOFF2 support

**Builds on:** Scenario 1, S-B. **Technical guide ref:** §5.3

**Given** the loader from Scenario 1
**When** the user picks a `.woff` or `.woff2`
**Then** magic-byte sniffing identifies it (`wOFF` / `wOF2`)
**And** the original bytes are passed to `FontFace` for rendering (browsers decode natively)
**And** `borno-core` decodes it to SFNT for parsing
**And** the decoded SFNT is cached locally, so the decode does not re-run on the next launch for the same file.

**Given** a corrupt or truncated WOFF/WOFF2
**Then** the decode failure is returned as a typed error and shown as a user-facing message, not an uncaught exception.

**Rust**
- `borno-core/container.rs`: `to_sfnt(bytes) -> Result<Vec<u8>, FontError>` (passthrough for TTF/OTF).
- `src-tauri`: `cache_put(hash, sfnt)` and `cache_get(hash)` writing to `<app-data>/fonts/<hash>.sfnt`.

**Frontend:** call `to_sfnt` on load, check the cache by content hash first, show errors.

**Tests:** `cargo test` WOFF2 → SFNT round-trip (valid SFNT magic bytes and sane table count); corrupt and truncated fixtures return errors. Manual: relaunch and confirm via a log line that the second load hits the cache.

**Definition of done:** a `.woff2` renders identically to the same font's `.ttf`, **and** its metadata (once Scenario 4 lands) matches. A second launch skips decoding (verified by a log or breakpoint, not just visually).

---

### Scenario 4 — Font metadata parsing + Info tab

**Builds on:** Scenario 1 (Scenario 3 for decoded fonts). **Technical guide ref:** §6

**Given** any loaded font (TTF/OTF or decoded WOFF/WOFF2)
**When** the user switches the side panel to its **Info** tab
**Then** it shows label/value rows: family name, subfamily/style, version, designer/manufacturer (if present), units per em, glyph count, with values in monospace
**And** `name` table strings decode correctly whether they are UTF-16BE or Mac Roman.

**Given** the font contains an `fvar` table
**Then** the Info tab flags it as a variable font, and the Controls tab's variable-axis section **exists in the layout** only for this font (it is absent from the DOM, not disabled, for static fonts). Axis sliders arrive in Scenario 10.

**Given** `OS/2.fsType` restricts embedding
**Then** an embedding-permission notice appears below the metadata rows.

**Rust (`borno-core`)**
- `metadata.rs` (`head`, `name`, `OS/2`, `post`, `maxp`, `hhea`), `cmap.rs`, `fvar.rs`, `features.rs`.
- `parse_font(sfnt) -> FontMetadata` including `metrics` and `featureTags` (needed by Scenarios 2 follow-up, 8 and 10).

**Frontend**
- `InfoTab.tsx` and the conditional variable-axis section scaffold.
- Switch the guide lines (Scenario 2) to prefer table metrics, still cross-checked against `measureText`.

**Tests:** `cargo test` against Noto fixtures for each script; separate fixtures for UTF-16BE and Mac Roman `name` entries; a variable-font fixture; a font with a designer field.

**Definition of done:** load three real fonts (one static, one variable, one with the designer populated) and confirm the panel shows correct, distinct metadata for each.

---

## M3 — Library

### Scenario 5 — Multi-font library with per-font persistence

**Builds on:** Scenario 4. **Technical guide ref:** §5.4, §9, §10

**Given** one or more fonts are loaded
**When** the user loads a second font
**Then** both appear as pill chips in the Tester top bar (a filled dot marks the active one; not a dropdown), and switching swaps the Display Box rendering instantly.

**Given** the user typed custom text and adjusted `TypographySettings` while Font A is selected
**When** they switch to Font B and back to Font A
**Then** Font A's text and settings are exactly as left. Persistence is keyed per `FontAsset.id`, not global.

**Given** the user loads the same font file a second time (same content hash)
**Then** the existing asset is reused and the same bytes are never decoded or registered needlessly.

**Rust (`src-tauri`):** SQLite (`db.rs`) with `fonts` and `settings` tables; commands `save_font_record`, `list_font_records`, `save_settings`, `load_settings`.

**Frontend**
- `fonts.ts`, `displayText.ts`, `typography.ts` stores as `Record<FontAsset.id, …>`.
- Restore fonts and settings on launch (re-register `FontFace` for each stored font).
- Home screen: simple grid of loaded fonts, each card rendering its family name in its own typeface *(confirm this default; no favorites or recents)*.

**Tests:** Vitest for store isolation. Playwright/integration: mock the picker, type text, assert the Display Box's computed `font-family` equals the freshly registered family key.

**Definition of done:** load 3 fonts, customize each differently, bounce between them in random order, restart the app, and confirm nothing bleeds across fonts.

---

### Scenario 6 — Delete loaded fonts

**Builds on:** Scenario 5. **Technical guide ref:** §5.2, §10

**Given** fonts loaded as pill chips in the Tester top bar
**When** the user clicks the "×" revealed on chip hover/focus (follow the general chip styling; do not invent an unrelated treatment)
**Then** the font is removed from the library, its chip disappears, and its persisted `TypographySettings` and text are **discarded**, not just hidden
**And** its `FontFace` is removed with `document.fonts.delete(face)`, its cached bytes and database rows are deleted.

**Given** the deleted font was the active one
**Then** the app selects the next remaining font (or the previous one if it was last), restoring that font's own settings
**And** if it was the only font, the Tester returns to the empty "Load a font to get started" state with no crash and no stale registered family.

**Given** the user deletes a non-active font
**Then** the active font's content, settings and scroll position are completely unaffected.

**Rust:** `delete_font_record(id)` removes DB rows and the cached file.

**Frontend:** chip delete affordance, selection fallback logic, `unregisterFont`.

**Tests:** Vitest for selection fallback (delete active/middle/last/only). Assert `document.fonts` no longer contains the family.

**Definition of done:** load 3 fonts; delete the active one (fallback and restore correct); delete a non-active one (no effect on the active font); delete the last one (empty state returns cleanly).

---

### Scenario 7 — Sample text presets

**Builds on:** Scenario 2. **Technical guide ref:** §14 (Appendix)

**Given** the bundled `public/sample_texts/*.json`
**When** the user clicks a language chip
**Then** that language's pangram/sample is inserted into the Display Box (state the replace-vs-append convention in the UI).

**Given** "Insert Lorem Ipsum" and "Insert glyph grid" quick actions
**When** clicked
**Then** the Display Box fills with Latin Lorem Ipsum, or an A–Z / a–z / 0–9 / punctuation grid.

**Given** the sample-chip row below the Display Box
**Then** the "Reset to font's own name" chip is styled as the primary chip (accent border/text), while the others use the neutral chip style.

**Rust:** none.

**Frontend:** JSON loader, chip row, `lang` attribute set on the Display Box from the chosen sample (helps shaping and line-breaking).

**Tests:** Vitest that every language row in the appendix has a JSON entry. Playwright: clicking a chip changes the box content; no network requests are made.

**Definition of done:** every appendix language has a working chip with zero network calls, the reset chip is visually distinct, and any pangram not authored in-house is credited in `SOURCES.md`.

---

## M4 — Scripts and views

### Scenario 8 — RTL/bidi handling + missing-glyph warning

**Builds on:** Scenario 4 (needs parsed `cmap`), Scenario 7. **Technical guide ref:** §7.2

**Given** the `cmap` is parsed into `supportedCodepoints`
**When** the user types or pastes Arabic or Hebrew text
**Then** the Display Box direction flips to RTL automatically, based on the text itself and not the app locale.

**Given** the loaded font's `cmap` does not cover every codepoint in the typed text
**Then** a dismissible banner appears above the Display Box, styled with the `accent` token, with copy such as "This font does not include glyphs for 6 characters — showing fallback", and/or the unsupported characters are highlighted
**And** the check uses the real `cmap` data, not `OS/2` Unicode-range bits
**And** dismissing the banner does not suppress it permanently. It reappears when new unsupported text is entered.

**Rust:** none new (uses Scenario 4 output).

**Frontend:** `bidi.ts`, coverage-check function (ignore whitespace/control characters), banner component, optional per-character highlight.

**Tests:** Vitest for coverage and bidi detection. Playwright with Noto fixtures: paste Arabic into a Latin-only font and confirm both the RTL flip and the banner; paste Latin into an Arabic font and confirm the warning for missing codepoints.

**Definition of done:** pasting Arabic into a Latin-only font fires the banner correctly, and text direction follows the typed content, verified with Noto fixtures.

---

### Scenario 9 — Compare screen + Specimen/Waterfall screen

**Builds on:** Scenario 5. **Technical guide ref:** §11.1

**Given** 2 or more fonts are loaded
**When** the user opens Compare
**Then** one shared text input sits above equal-width columns (one per font, 2–4), each headed by font name and style in a small monospace tag, rendering the same text with synced scrolling.

**Given** a font is selected
**When** the user opens Specimen/Waterfall
**Then** the same text renders in stacked rows at a size ladder (for example 12 → 96 px), each prefixed with its size in a monospace label.

**Rust:** none.

**Frontend:** CSS grid columns, scroll-sync handler (or one shared scroll container), size-ladder rows.

**Tests:** Playwright: scrolling one column scrolls the others; each column's computed `font-family` matches its font; ladder labels match sizes.

**Definition of done:** compare 3 fonts on identical text with scroll in sync and correct headers; the waterfall shows visibly distinct size steps with legible labels.

---

## M5 — Advanced typography

### Scenario 10 — Variable font axis sliders + OpenType feature toggles

**Builds on:** Scenario 4. **Technical guide ref:** §6, §7.1

**Given** a loaded font's `fvar` exposes axes (`wght`, `wdth`, `slnt`, `opsz`, or custom)
**When** the Controls tab is open
**Then** a variable-axis section appears with one slider per axis, labeled by tag, showing the live value in monospace. The section **must not exist in the DOM** for fonts without `fvar`
**And** dragging a slider updates the Display Box live, bounded by the axis's min/default/max.

**Given** the font's `GSUB`/`GPOS` expose features (`liga`, `smcp`, `ss01`, `tnum`, …)
**When** the user toggles a feature's pill switch
**Then** the rendered text reflects it (for example ligatures join and unjoin). Only features actually present in `featureTags` are offered.

**Rust:** already provided by Scenario 4 (`axes`, `featureTags`). Add friendly names for common feature tags if desired.

**Frontend:** axis sliders → `font-variation-settings`; feature switches → `font-feature-settings`; both feed `useDisplayStyle()` and are stored per font in `TypographySettings`.

**Tests:** Vitest for CSS string generation. Manual (real webviews): one OFL variable font with `wght` + `wdth` shows different letterforms as sliders move; a font with ligatures shows `fi`/`fl` joining and unjoining.

**Definition of done:** both behaviors verified in the real Tauri webview on all three OSes.

---

### Scenario 14 — Text border (stroke) around the Display Box text

**Builds on:** Scenario 2 and the S-C spike. **Technical guide ref:** §8

#### Why this scenario is high risk

A stroke is a line drawn along each glyph's outline, **centered on the outline**. Half the thickness grows outward, half grows **inward over the letter's own fill**. At 10px, 5px of stroke covers the letter, and thin features like the counters of "e" and "a" can be swallowed entirely. The acceptance criteria require the stroke to sit **behind** the fill.

The standard CSS fix is:

```css
-webkit-text-stroke: 10px #c1443b;
paint-order: stroke fill;       /* paint stroke first, fill on top */
```

`paint-order` is well supported on SVG text, but support on **HTML text** is newer and less uniform. Tauri doesn't bundle a browser. It uses the OS webview:

| OS | Webview | Version depends on |
|---|---|---|
| Windows | WebView2 (Chromium) | Installed runtime |
| macOS | WKWebView (WebKit) | macOS version |
| Linux | WebKitGTK | Distro package version |

Behavior therefore cannot be assumed. It has to be verified on all three. (With Flutter the engine is yours and the stroke is identical everywhere. This is a known trade-off of the Tauri approach.)

**Playwright and CI cannot answer this.** Their browser engines are not the same as these webviews, so the check must be done by eye in the real Tauri app.

#### Phase 1 — Spike (run at M0 as S-C; about one day)

Build a throwaway page and run it inside the real Tauri webview on **Windows, macOS and Linux**.

**Test cases**
1. 12px stroke + `paint-order: stroke fill` on a bold sans (for example Noto Sans Bold) and on a high-contrast serif, on letters with small counters.
2. The same with a semi-transparent stroke color (alpha 0.5).
3. The same on a variable font with an axis changed.
4. The same on Bengali (conjuncts) and Arabic (joined forms) samples.
5. Multi-line text that wraps.
6. A **layered-duplicate** version of cases 1–5 (see Option B below) for comparison.

**Pass criteria for Option A:** on all three OSes the fill is fully intact (counters not filled in), only the outer half of the stroke is visible, alpha looks correct, and complex-script shaping is unaffected.

**Output:** screenshots per OS committed to the repo as the decision record, and a short note recording which option was chosen.

#### Phase 2 — Decide

```
Does `paint-order: stroke fill` pass on Windows + macOS + Linux?
 ├─ YES on all three  ->  Option A (single element, pure CSS)
 └─ NO on any         ->  Option B (layered duplicate)   <- recommended fallback
                          Option C (multi-offset text-shadow) only if Option B proves
                          too costly and thin-glyph accuracy is acceptable
```

#### Options and recommendations

**Option A — Single element with `paint-order` (preferred if the spike passes).**
Pure CSS, one element, native editing and wrapping, no sync work.

**Option B — Layered duplicate (recommended fallback).**
Stack copies of the same text with identical typography, with a transparent real input on top. The fill layer paints over the stroke layer, so only the outer half of the stroke shows, which is the same visual result as `paint-order`.

```html
<div class="stage">
  <svg class="guides" aria-hidden>…</svg>
  <div class="layer shadow" aria-hidden>{text}</div>   <!-- text-shadow, transparent fill (Scenario 15) -->
  <div class="layer stroke" aria-hidden>{text}</div>   <!-- -webkit-text-stroke, transparent fill -->
  <div class="layer fill"   aria-hidden>{text}</div>   <!-- plain fill, on top -->
  <textarea class="input" spellcheck="false"></textarea> <!-- transparent text, visible caret -->
</div>
```

Rules to keep layers aligned:
- Identical font, size, line height, letter spacing, alignment, padding, `dir`, `lang`, `font-variation-settings` and `font-feature-settings` on every layer, all derived from the single `useDisplayStyle()` hook.
- Mirror `scrollTop`/`scrollLeft` onto the layers, or use one shared scroll container.
- Native caret, selection and IME composition stay on the real `<textarea>`.
- Verify per webview that `text-shadow` on a transparent-text layer renders as expected and whether the shadow follows the stroke's outer edge. If not, apply the shadow to the stroke layer.
- Costs: more DOM and strict style synchronization.

**Option C — Multi-offset `text-shadow` (last resort).**
Fake the outline with many same-color shadows on concentric rings. Shadows always paint behind text, so the fill is never eaten. Not a true stroke: it can show small gaps on thin features, and semi-transparent colors stack where shadows overlap, so opacity looks wrong. Use only for opaque outlines. It shares `text-shadow` with Scenario 15, so the outline shadows must be listed **first** (first shadow paints on top), followed by the user's drop shadow.

```ts
function outlineShadows(t: number, color: string): string {
  const rings = [t, t * 0.66, t * 0.33].filter(r => r > 0.25);
  return rings.flatMap(r => {
    const n = Math.max(12, Math.ceil(2 * Math.PI * r));
    return Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return `${(r * Math.cos(a)).toFixed(2)}px ${(r * Math.sin(a)).toFixed(2)}px 0 ${color}`;
    });
  }).join(', ');
}
```

**Not recommended for the live Display Box**

| Alternative | Why not |
|---|---|
| SVG `<text>` | No automatic line wrapping; editing needs a mirrored hidden input; paragraph-length text becomes hard |
| SVG filter (`feMorphology`) | Square kernel gives boxy corners, rounding needs extra blur-and-threshold, can be slow on large text, still needs per-webview testing |
| Canvas 2D | Correct by construction, but loses native editing, wrapping and selection and requires custom line-breaking |
| Rust outline rendering | Means building a text engine (shaping, bidi, line-breaking). Disproportionate for one effect |

#### Phase 3 — Build

**Acceptance criteria**

**Given** a font is loaded and rendering per Scenario 2
**When** the user opens the Controls tab
**Then** a "Border" section appears below the Colour section, with a pill switch and, **only when enabled**, a color swatch (same picker pattern as the foreground/background swatches), a thickness slider and an opacity slider.

**Given** the border is enabled
**When** the user drags the thickness slider
**Then** the text visibly grows a stroke live, rendered **behind** the fill so the fill is never obscured, bounded to 0–12 px so extreme values cannot obliterate the glyph's counters.

**Given** the border is enabled
**When** the user drags the opacity slider
**Then** the stroke's alpha updates live from transparent to opaque, independent of the fill color and opacity.

**Given** the border is enabled
**When** the user changes the border color
**Then** only the stroke color changes; the fill color is unaffected.

**Given** the user disables the Border switch
**Then** the stroke disappears immediately and the text renders exactly as before the border was ever enabled.

**Given** the user customized Font A's border and switches to Font B and back (Scenario 5)
**Then** Font A's border settings (enabled, color, thickness, opacity) are restored exactly.

**Tasks**
- Implement the option chosen in Phase 2 inside `screens/tester/components/DisplayBox/` only.
- Add `border` to `TypographySettings` and persist it per font (Scenario 5 storage).
- Controls tab "Border" section with the pill switch and conditional controls.
- If Option B or C is chosen, route all values through `useDisplayStyle()` so every layer stays in sync.

**Tests**
- Vitest: border value → CSS output (stroke width, color with alpha, clamping at 0 and 12).
- Playwright: layer/stroke present with expected computed styles; disabling returns the pre-border DOM/style output. For Option B, assert all layers share identical font and layout styles.
- **Manual, in the real Tauri app on Windows, macOS and Linux:** thick stroke on a letter with small counters, semi-transparent stroke, wrapped multi-line text, Bengali and Arabic samples. Compare against the committed reference screenshots.
- Where possible, `tauri-driver` smoke tests (check current platform support; macOS has historically lacked WebDriver).

**Definition of done:** enable the border on a loaded font and confirm thickness, opacity and color each update the stroke live and independently of the fill; disable it and confirm a clean revert; switch fonts and back and confirm per-font persistence. Verified visually on all three OSes with no inner-fill erosion.

---

### Scenario 15 — Text shadow around the Display Box text

**Builds on:** Scenario 2, and Scenario 14 (shares the Display Box layering decision). **Technical guide ref:** §8.6

**Given** a font is loaded and rendering per Scenario 2
**When** the user opens the Controls tab
**Then** a "Shadow" section appears below Border, with a pill switch and, only when enabled, five controls: color swatch, thickness slider (blur radius), spread slider (offset distance), density slider (opacity), and angle slider/dial (0–360°).

**Given** the shadow is enabled
**When** the user drags the angle control
**Then** the shadow direction rotates live around the text, computed as `offset = (spread·cos(angle), spread·sin(angle))`. Document the convention (for example 0° = right, increasing clockwise) in a tooltip.

**Given** the shadow is enabled
**When** the user drags spread, thickness or density
**Then** the shadow distance, blur radius or opacity updates live, each independent of the others.

**Given** the shadow is enabled
**When** the user changes the shadow color
**Then** only the shadow color changes; fill and border colors are unaffected.

**Given** both Border and Shadow are enabled
**Then** they render layered correctly (shadow at the back, then border stroke, then fill on top) with no visual conflict.

**Given** the user disables Shadow
**Then** it disappears immediately and the text renders exactly as before.

**Given** the user customized Font A's shadow and switches fonts and back
**Then** Font A's shadow settings (enabled, color, thickness, spread, density, angle) are restored exactly.

**Rust:** none.

**Frontend**
- Add `shadow` to `TypographySettings` and persist per font.
- `text-shadow: dx dy blur rgba(...)` with `dx = spread·cos(angle)`, `dy = spread·sin(angle)`.
- Layering depends on the Scenario 14 result:
  - **Option A:** one `text-shadow` on the same element as the stroke; verify shadow-versus-stroke ordering in each webview.
  - **Option B:** shadow on its own back layer (see Scenario 14).
  - **Option C:** merge into one `text-shadow` list, outline shadows first.

**Tests:** Vitest for offset math at 0°, 90°, 180°, 270°, and for alpha. Playwright: computed `text-shadow` has the expected offsets and alpha; enabling both effects renders all three layers in correct z-order. Manual visual check on all three OSes.

**Definition of done:** angle, spread, thickness, density and color each update the shadow live and independently; border and shadow together layer correctly; disabling the shadow reverts cleanly; settings persist per font.

---

## Cross-cutting: Testing checkpoints (run alongside every scenario)

- **After Scenario 1:** magic-byte sniffing tests pass against known fixtures.
- **After Scenario 3:** WOFF2 → SFNT round-trip test passes (valid SFNT magic bytes, sane table count).
- **After Scenario 4:** `cmap` coverage checks against known codepoints per script; `name` table encodings (UTF-16BE and Mac Roman).
- **After Scenario 5:** integration test: mock the picker, type text, assert the Display Box's resolved `font-family` equals the freshly registered family key.
- **After Scenario 6:** deleting the active font falls back sensibly or shows the empty state; no stale family remains in `document.fonts`; deleting a non-active font never touches the active one.
- **After Scenario 8:** Display Box renders without exceptions for Latin/Bengali/Devanagari/CJK/Arabic samples against matching Noto fixtures; RTL layout test for Arabic.
- **After Scenario 14:** stroke renders behind the fill for at least one thickness; disabling returns an identical render to the pre-border baseline; reference screenshots per OS updated.
- **After Scenario 15:** shadow offset correct for angles 0°/90°/180°/270°; border + shadow render all three layers in correct order.
- **Future, explicitly deferred:** CI would run `cargo test`, Vitest and `tauri build` on Windows, macOS and Linux. Do not enable workflows until requested; current validation is local only.
- **Ongoing:** the manual QA checklist (one font per major script family, one variable font, one ligature font, one deliberately-incomplete-coverage font) run on all three OSes, not just one. Playwright's engines are not the Tauri webviews, so anything visual needs this manual pass.
