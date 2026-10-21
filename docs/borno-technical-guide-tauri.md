# Borno Font Preview — Technical Guide (Tauri + Rust)

> **Borno** (বর্ণ / वर्ण — "letter" or "character") lets a user load a font file and preview it live against any text they type, in any script: Latin, Bengali, Devanagari, Chinese, Arabic, Cyrillic and beyond.
>
> This guide describes the **Tauri 2 + Rust + web frontend** implementation. It supersedes the Flutter-specific parts of `borno-font-tester-technical-guide.md`. Product goals and the approved visual design (`borno-ui-design.html`) are unchanged. The build order and per-scenario tasks live in the companion file `borno-roadmap.md`.

---

## 1. Project Overview

| | |
|---|---|
| **Name** | Borno Font Preview |
| **Platform** | Desktop: Windows, macOS, Linux (Tauri 2) |
| **Core idea** | Load a local font file (`.ttf`, `.otf`, `.woff`, `.woff2`), type or paste text, and render it live in a Display Box using that font |
| **License** | Open source (MIT or Apache-2.0) |
| **Primary user** | Type designers, developers, students and hobbyists who want a quick, offline way to test glyphs without installing a font system-wide |

**Goals**
- Zero friction: pick a font file, start typing, see it rendered. No installation, no network.
- True multi-script support (Latin, Indic, CJK, Arabic/RTL, Cyrillic, Greek, and anything the font's glyph tables cover).
- Multiple fonts open at once, with easy A/B comparison.
- Inspect basic font metadata without external tools.
- Fully offline, no telemetry, no ads.

**Non-goals**
- Not a font editor (no glyph, hinting or kerning-pair editing).
- Not a font manager (never installs fonts system-wide).
- Not a licensing-compliance tool (embedding permission bits are shown as a courtesy only).

---

## 2. Scope of This Build

The build covers **Scenarios 0–10, 14 and 15** from the original scenarios document. Scenarios 11, 12 and 13 are intentionally **out of scope** for this build.

| In scope | Out of scope (deferred) |
|---|---|
| App shell, theming, navigation (0) | Desktop platform pass, drag-and-drop from file managers, OS text-scaling work (11) |
| Load TTF/OTF, Display Box, typography controls (1, 2) | About dialog and open-source credits page (12) |
| WOFF/WOFF2, metadata/Info tab (3, 4) | Glyph browser, PNG/SVG export, favorites/recents library with thumbnails (13) |
| Multi-font library, per-font persistence, delete (5, 6) | |
| Sample text presets (7) | |
| RTL and missing-glyph warning (8) | |
| Compare and Specimen screens (9) | |
| Variable axes and OpenType toggles (10) | |
| Text border/stroke (14) and text shadow (15) | |

**Consequences of the deferred scenarios (decide before starting):**
- **File loading is via the native file dialog only.** Drag-and-drop was part of Scenario 11. The code should still route loading through one `loadFiles()` function so drag-and-drop can be added later without touching the pipeline.
- **No About dialog.** The Settings screen contains only the app-theme toggle and a "clear cache" action. Bundled OFL test fonts (Noto) are used for tests only and are not shipped in the app, so no in-app credits page is required yet. If you do bundle fonts in the shipped app, add the credits page back.
- **Home screen is a simple launcher:** a "Load Font" button and a grid of currently loaded fonts (family name rendered in its own typeface). No favorites, recents or thumbnails. *(Open decision: confirm this default with the product owner.)*
- **OS font-size accessibility** is not tested in this build. Use `rem` units for app chrome and fixed `px` for the Display Box anyway, so the work isn't blocked later.
- **`.ttc` collections** are optional. See §5.5.

---

## 3. Tech Stack

| Concern | Choice | Notes |
|---|---|---|
| Shell | **Tauri 2** | Native installers, Rust backend, OS webview |
| Frontend | **TypeScript + Vite + React** | Svelte or Solid are acceptable swaps |
| State | **Zustand** | Per-font settings are a plain map keyed by `FontAsset.id` |
| Font rendering | **Browser `FontFace` API + CSS** | Shaping, bidi, line-breaking, variable axes and OpenType features are done by the engine |
| Font parsing | **Rust crate `borno-core`** (`ttf-parser` or `skrifa`) compiled to **WASM** | Runs in the webview. No IPC round-trip per parse |
| Native layer | **`src-tauri/`** (Rust) | File reading, cache directory, persistence |
| Persistence | **SQLite** via `rusqlite` in custom commands (or `tauri-plugin-sql`) + app-data directory for cached bytes | |
| Color picker | `react-colorful` (or `<input type="color">`) | |
| Fonts for app UI | Fraunces, Inter, IBM Plex Mono (bundled) | See §11 |
| Testing | `cargo test`, Vitest, Playwright, `tauri-driver` | See §12 |
| CI | GitHub Actions matrix: Windows, macOS, Linux | |

> Verify crate and package versions and maintenance status at implementation time. The WOFF/WOFF2 decoder crate in particular must be checked (see §5.3).

**Why parse in WASM rather than a Tauri command?** The frontend already holds the bytes, and parsing is fast and synchronous-friendly. Keeping it in WASM avoids copying font bytes over IPC for every parse. A Tauri command that wraps the same `borno-core` crate is an acceptable alternative if the WASM toolchain proves troublesome. The crate has no Tauri dependency so either works.

---

## 4. Architecture & Folder Structure

```
borno/
├── package.json
├── vite.config.ts
├── index.html
│
├── crates/
│   └── borno-core/                 # Pure Rust, no Tauri dependency
│       ├── Cargo.toml              # crate-type = ["cdylib", "rlib"]
│       └── src/
│           ├── lib.rs              # wasm-bindgen entry points
│           ├── sniff.rs            # magic-byte detection
│           ├── container.rs        # WOFF/WOFF2 -> SFNT (and optional TTC face extraction)
│           ├── metadata.rs         # name / head / OS/2 / post / maxp
│           ├── cmap.rs             # supported codepoints
│           ├── fvar.rs             # variable axes
│           └── features.rs         # GSUB/GPOS feature tags
│
├── src-tauri/
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── capabilities/               # dialog + minimal fs permissions
│   └── src/
│       ├── main.rs
│       ├── commands.rs             # pick/read font, cache, persistence
│       └── db.rs                   # SQLite schema + queries
│
├── src/
│   ├── main.tsx
│   ├── App.tsx                     # rail + routing shell
│   ├── core/
│   │   ├── theme/                  # CSS variables from §11 tokens
│   │   └── utils/                  # bidi.ts, hash.ts
│   ├── data/
│   │   ├── borno-core-wasm/        # generated by wasm-pack
│   │   ├── models.ts               # FontAsset, FontMetadata, TypographySettings
│   │   ├── fontRegistry.ts         # FontFace add/remove, family keys
│   │   └── fontApi.ts              # wrappers over Tauri invoke()
│   ├── state/
│   │   ├── fonts.ts
│   │   ├── displayText.ts
│   │   └── typography.ts
│   ├── screens/
│   │   ├── home/  tester/  compare/  specimen/  settings/
│   │   └── tester/components/
│   │       ├── DisplayBox/         # see §8 for the layered structure
│   │       ├── GuideLines.tsx
│   │       ├── ControlsTab.tsx
│   │       └── InfoTab.tsx
│   └── components/                 # Chip, PillSwitch, SegmentedControl, Rail
│
├── public/sample_texts/            # per-language pangram JSON + SOURCES.md
├── tests/
│   ├── unit/  e2e/
│   └── fixtures/                   # Noto test fonts (OFL)
├── README.md  LICENSE  CONTRIBUTING.md
└── .github/workflows/ci.yaml
```

**Layering rule:** screens and components never call `invoke()` or `FontFace` directly. They go through `fontApi.ts` and `fontRegistry.ts`. This keeps the native layer replaceable (for example, for a future browser build or drag-and-drop).

---

## 5. Font Pipeline

### 5.1 Supported formats and sniffing

Never trust the file extension. Sniff the first 4 bytes in `borno-core/sniff.rs`:

| Format | Magic bytes |
|---|---|
| TrueType (`.ttf`) | `00 01 00 00` |
| OpenType/CFF (`.otf`) | `4F 54 54 4F` ("OTTO") |
| TrueType Collection (`.ttc`) | `74 74 63 66` ("ttcf") |
| WOFF | `77 4F 46 46` ("wOFF") |
| WOFF2 | `77 4F 46 32` ("wOF2") |

Anything else returns `FontType::Unknown`, and the UI shows an "unrecognized font format" message. Never crash.

### 5.2 Registering a font for rendering

```ts
async function registerFont(asset: FontAsset): Promise<void> {
  const face = new FontFace(asset.familyKey, asset.bytes.buffer);
  await face.load();                 // rejects if the browser rejects the font
  document.fonts.add(face);
  registry.set(asset.id, face);
}

function unregisterFont(id: string) {
  const face = registry.get(id);
  if (face) { document.fonts.delete(face); registry.delete(id); }
}
```

- `face.load()` rejecting is a **second layer of validation** after sniffing: browsers run their own font sanitizer. Surface it as the same user-facing "could not load this font" error.
- Unlike Flutter's `FontLoader`, fonts **can be unregistered**, so deleting a font (Scenario 6) really removes the family.

### 5.3 WOFF and WOFF2

- **Rendering:** hand the original WOFF/WOFF2 bytes straight to `FontFace`. Browsers decode them natively. No decoder is needed to *display* them.
- **Parsing:** the Rust table parser needs raw SFNT. WOFF2 stores tables compressed and transformed, so `borno-core/container.rs` must decode WOFF/WOFF2 to SFNT before reading `name`, `cmap`, `fvar` and so on.
- **Crate selection:** look for a maintained pure-Rust WOFF/WOFF2 decoder (for example `wuff`). Check its license, maintenance status and WASM compatibility **before Scenario 3 starts**. If no suitable crate exists, the fallback is to call the decode via a Tauri command using a native crate (the one that wraps the reference C++ decoder), which is acceptable for a desktop-only build.
- **Cache:** after decoding, store the SFNT bytes (and parsed metadata) in the app-data directory keyed by content hash, so relaunching doesn't re-run Brotli/zlib decompression.
- **Error handling:** a corrupt or truncated file returns a typed error from Rust. The UI shows a message and never an uncaught exception.

### 5.4 Family keys

`FontFace` registers by family string, and two files can share an internal family name. Always generate a unique key:

```
familyKey = `${sanitizedFileName}_${contentHash}`   // contentHash = SHA-256, truncated
```

Keep a separate human-readable `displayName` (from the `name` table, IDs 16 then 1, falling back to the filename). If the same file (same hash) is loaded twice, reuse the existing asset instead of registering again.

### 5.5 TTC collections (optional)

Browsers generally don't accept `.ttc` as a font source. If you support collections:
- `borno-core` extracts one face from the collection into standalone SFNT bytes and that is what goes to `FontFace`.
- If the collection contains several faces, let the user pick one.
- **Verify behavior early** (it varies by engine). If it proves costly, treat `.ttc` as unsupported and show a clear message instead. This is a safe cut for this build.

---

## 6. Font Parsing (`borno-core`)

Parsed on load, returned to the frontend as one `FontMetadata` object.

| Table | Used for |
|---|---|
| `head` | `unitsPerEm`, revision |
| `name` | Family (IDs 1/16), subfamily (2/17), full name (4), version (5), manufacturer (8), designer (9), license (13). Entries are **UTF-16BE (Windows) or Mac Roman**, so decode per platform ID. Don't assume UTF-8. |
| `OS/2` | Weight/width class, `fsType` (embedding flags), `sCapHeight`, `sxHeight`, `fsSelection` (USE_TYPO_METRICS bit) |
| `hhea` | Ascender, descender, line gap |
| `post` | Italic angle, glyph name format |
| `maxp` | Glyph count |
| `fvar` | Presence means variable font. Axis tags with min/default/max |
| `cmap` | Definitive set of supported Unicode codepoints, used for the missing-glyph warning |
| `GSUB` / `GPOS` | Feature tags actually present (`liga`, `smcp`, `ss01`, `tnum`, …) |

Exposed API (illustrative):

```rust
#[wasm_bindgen]
pub fn sniff(bytes: &[u8]) -> FontType;

#[wasm_bindgen]
pub fn to_sfnt(bytes: &[u8]) -> Result<Vec<u8>, FontError>;   // WOFF/WOFF2 -> SFNT; passthrough for TTF/OTF

#[wasm_bindgen]
pub fn parse_font(sfnt: &[u8]) -> Result<FontMetadata, FontError>;
```

`FontMetadata` includes everything in §9 plus `metrics` (cap height, x-height, ascender, descender) and `featureTags`, because the guide lines (§7.3) and OpenType toggles (Scenario 10) depend on them. Do not use `OS/2` Unicode-range bits to decide coverage. They are only a rough hint.

---

## 7. Rendering the Display Box

### 7.1 CSS mapping

| Control | CSS |
|---|---|
| Font | `font-family: "<familyKey>"` (no generic fallback, so missing glyphs are easier to spot) |
| Size, line height, letter spacing, alignment | `font-size`, `line-height`, `letter-spacing`, `text-align` |
| Variable axes | `font-variation-settings: "wght" 650, "wdth" 90` |
| OpenType features | `font-feature-settings: "liga" 1, "smcp" 1, "ss01" 1` |
| Direction | `dir="auto"`, or an explicit `dir` computed by `bidi.ts` |
| Language hint | `lang` attribute (helps CJK/Thai line-breaking and shaping) |
| Box light/dark | Own CSS variable scope on the Display Box, independent of the app theme on `:root` |

Don't hand-roll shaping or line-breaking. The engine does both, as long as the font contains the needed `GSUB`/`GPOS` tables.

### 7.2 RTL and missing-glyph warning

- **Direction** is detected from the typed text itself (scan for Arabic/Hebrew codepoint ranges), not from the app locale, so pasting Arabic into an English-UI app flips the box.
- **Coverage check:** compare every codepoint of the current text against `supportedCodepoints`. Ignore whitespace and control characters. If any are missing, show a dismissible banner in the `accent` token ("This font does not include glyphs for N characters — showing fallback"). Dismissal is not permanent: it reappears when new unsupported text is entered.
- Browsers fall back silently for missing glyphs, which can mislead a user testing coverage. `document.fonts.check()` does **not** give per-character coverage, so always use the `cmap` data.

### 7.3 Guide lines (the signature device)

Four dashed lines (cap height, x-height, baseline, descender) are drawn behind the text in `accent-2`, each with a small monospace label, recomputed whenever font size, line height or font changes.

```
scale        = fontSize / unitsPerEm
contentH     = (ascent + descent) * scale
halfLeading  = (lineHeightPx - contentH) / 2
baselineY    = lineTop + halfLeading + ascent * scale
capLineY     = baselineY - capHeight * scale
xLineY       = baselineY - xHeight * scale
descLineY    = baselineY + descent * scale          // descent as a positive magnitude
```

**Metric source:** which ascent/descent an engine actually uses (`hhea`, typo, or win metrics) can differ by engine and platform. At runtime, calibrate with `canvas.measureText()`:
- `fontBoundingBoxAscent` / `fontBoundingBoxDescent` for ascent/descent as the engine lays them out.
- `actualBoundingBoxAscent` of "H" and "x" as a fallback when `OS/2.sCapHeight` or `sxHeight` is zero.

Prefer the measured values when they disagree with the table values. Render the lines in an absolutely positioned SVG layer **behind** the text layers.

---

## 8. Text Effects: Border (Scenario 14) and Shadow (Scenario 15)

> **This is the highest-risk area of the build.** Read this section before starting Scenario 2, because the Display Box structure chosen there determines how cheap the fallback is.

### 8.1 What the problem is

A stroke is a line drawn along each glyph's outline, **centered on the outline**. Half of its thickness grows outward, half grows inward over the letter's own fill. At 10px, 5px of stroke covers the letter, and thin features such as the counters of "e" and "a" can be swallowed entirely. Scenario 14 requires the stroke to sit **behind** the fill so the fill is never obscured.

The standard CSS fix:

```css
.display-box {
  -webkit-text-stroke: 10px #c1443b;
  paint-order: stroke fill;      /* paint stroke first, fill on top */
}
```

`paint-order` has long worked on SVG text. Its support on **HTML text** is newer and less uniform. Tauri doesn't bundle a browser. It uses the OS webview:

| OS | Webview | Version depends on |
|---|---|---|
| Windows | WebView2 (Chromium) | Installed runtime |
| macOS | WKWebView (WebKit) | macOS version |
| Linux | WebKitGTK | The distro's package version |

Because of this, **behavior cannot be assumed**. It must be tested on all three. With Flutter the engine is yours, so the stroke looks identical everywhere. In Tauri, this feature is one of the places the three engines might differ.

### 8.2 Required spike (do this first, before building the UI)

Create a throwaway test page and run it inside the actual Tauri webview on **Windows, macOS and Linux**. Time-box to about one day (the check itself is under an hour per OS).

**Test cases:**
1. 12px `-webkit-text-stroke` + `paint-order: stroke fill` on a font with small counters (a bold sans such as Noto Sans Bold, and a high-contrast serif).
2. The same with a semi-transparent stroke color (alpha 0.5).
3. The same with a variable font with an axis changed.
4. The same on a Bengali sample (conjuncts) and an Arabic sample (joined forms).
5. Multi-line text that wraps.
6. Layered-duplicate version (§8.4, Option B) of cases 1–5, for comparison.

**Pass criteria for Option A (single element):** on all three OSes, the fill remains fully intact (counters not filled in), the visible outline is only the outer half of the stroke, alpha looks correct, and complex-script shaping is unaffected.

Record screenshots per OS and commit them to the repo as the decision record.

### 8.3 Decision flow

```
Spike: does `paint-order: stroke fill` pass on Windows + macOS + Linux?
 ├─ YES on all three  ->  Option A (single element, pure CSS)
 └─ NO on any         ->  Option B (layered duplicate)   <- recommended fallback
                          Option C (multi-offset text-shadow) only if Option B proves
                          too costly and thin-glyph accuracy is acceptable
```

### 8.4 The options

**Option A — Single element with `paint-order` (preferred if the spike passes)**
Pure CSS, one element, native editing and wrapping, zero sync work.

**Option B — Layered duplicate (recommended fallback)**
Several stacked copies of the same text with identical typography, plus a transparent input on top:

```html
<div class="stage">
  <svg class="guides" aria-hidden>…</svg>                       <!-- guide lines (§7.3) -->
  <div class="layer shadow" aria-hidden>{text}</div>            <!-- text-shadow, transparent fill -->
  <div class="layer stroke" aria-hidden>{text}</div>            <!-- -webkit-text-stroke, transparent fill -->
  <div class="layer fill"   aria-hidden>{text}</div>            <!-- plain fill, painted on top -->
  <textarea class="input" spellcheck="false"></textarea>        <!-- transparent text, visible caret -->
</div>
```

```css
.layer, .input { position:absolute; inset:0; white-space:pre-wrap; overflow-wrap:break-word;
                 font: inherit; padding: var(--box-padding); }
.stroke { color: transparent; -webkit-text-stroke: var(--bw) var(--bc); }
.shadow { color: transparent; text-shadow: var(--sh); }
.input  { color: transparent; caret-color: var(--fg); background: transparent; }
```

Rules to keep the layers aligned:
- **Identical** font, size, line height, letter spacing, alignment, padding, `dir`, `lang`, `font-variation-settings` and `font-feature-settings` on every layer. Drive them all from one `useDisplayStyle()` hook so they cannot diverge.
- Mirror the input's `scrollTop`/`scrollLeft` onto the layers (or put layers and input in one scroll container).
- Because the fill layer paints over the stroke layer, only the outer half of the stroke is visible, which is the same visual result as `paint-order`.
- Native input handling, IME composition, selection and caret all stay on the real `<textarea>`.
- **Verify** that `text-shadow` on a transparent-text layer renders as expected in each webview, and whether the shadow follows the stroke's outer edge. If not, apply the shadow to the stroke layer instead.

Costs: more DOM, strict style synchronization, and a little extra care with very long text.

**Option C — Multi-offset `text-shadow` (last resort)**
Fake the outline with many same-color shadows arranged on concentric rings around the glyph. Shadows always paint behind text, so the fill is never eaten.

```ts
// thickness t in px (0–12), colour already includes alpha
function outlineShadows(t: number, color: string): string {
  const rings = [t, t * 0.66, t * 0.33].filter(r => r > 0.25);
  return rings.flatMap(r => {
    const n = Math.max(12, Math.ceil(2 * Math.PI * r));        // points per ring
    return Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return `${(r * Math.cos(a)).toFixed(2)}px ${(r * Math.sin(a)).toFixed(2)}px 0 ${color}`;
    });
  }).join(', ');
}
```

- Not a true stroke. It can show small gaps at thin points and rounds corners. Test thin letterforms and counters visually.
- Semi-transparent colors **stack** where shadows overlap, so opacity will look wrong. Bake alpha into a separate compositing step or restrict this option to opaque outlines.
- Shares the `text-shadow` property with Scenario 15, so the outline list must come **first** (first shadow is painted on top), followed by the user's drop shadow.

**Not recommended for the live Display Box**

| Alternative | Why not |
|---|---|
| SVG `<text>` | `paint-order` works, but SVG has no automatic line wrapping, editing needs a mirrored hidden input, and paragraph-length text becomes hard |
| SVG filter (`feMorphology` dilation) | Square kernel makes corners look boxy, rounding needs blur-and-threshold, can be slow on large text, and still needs testing per webview |
| Canvas 2D (`strokeText` then `fillText`) | Correct by construction, but you lose native editing, wrapping and selection and must build line-breaking yourself |
| Rendering outlines in Rust | Means building a text engine (shaping, bidi, line-breaking). Disproportionate for one effect |

### 8.5 Design the Display Box for the fallback up front

To keep a switch from Option A to Option B cheap:
- In Scenario 2, build the Display Box as a component whose **styles come from a single `useDisplayStyle()` hook** and whose DOM lives in one `DisplayBox/` folder.
- Keep guide lines in their own absolutely positioned layer from the start.
- Do not scatter typography styles across components.

If the spike passes, nothing changes. If it fails, Scenario 14 swaps the single element for the layered structure inside `DisplayBox/` and nothing else.

### 8.6 Shadow (Scenario 15)

Standard `text-shadow`:

```
dx = spread * cos(angle)        // angle in degrees, 0° = right, increasing clockwise
dy = spread * sin(angle)        // (document the chosen convention in the UI tooltip)
text-shadow: dx dy blur color-with-alpha
```

Controls map as: thickness → `blur`, spread → offset distance, density → color alpha, angle → direction. When both effects are on, paint order is shadow (back), border, fill (front). With Option A/B this is natural. With Option C, merge into one `text-shadow` list with outline shadows first.

### 8.7 Effect controls and bounds

| Effect | Controls | Bounds |
|---|---|---|
| Border | enable switch, color, thickness, opacity | thickness 0–12 px so counters can't be fully obliterated; opacity 0–1 |
| Shadow | enable switch, color, thickness (blur), spread, density, angle | blur 0–40 px, spread 0–40 px, density 0–1, angle 0–360° |

Both are stored in `TypographySettings` per font (§9), and the controls render only when their switch is on.

---

## 9. Data Model

```ts
type FontType = 'ttf' | 'otf' | 'ttc' | 'woff' | 'woff2' | 'unknown';

interface FontAsset {
  id: string;               // content-hash based
  familyKey: string;        // unique CSS family registered via FontFace
  displayName: string;      // from name table, filename fallback
  originalPath?: string;
  bytes: Uint8Array;        // bytes passed to FontFace (original, or extracted TTC face)
  originalType: FontType;
  metadata: FontMetadata;
  loadedAt: number;
}

interface FontMetadata {
  familyName: string;
  subfamily: string;
  version?: string;
  designer?: string;
  manufacturer?: string;
  unitsPerEm: number;
  glyphCount: number;
  isVariable: boolean;
  axes: VariableAxis[];             // empty if !isVariable
  supportedCodepoints: Set<number>; // from cmap
  embeddingPermissionFlags: number; // OS/2 fsType
  metrics: { capHeight: number; xHeight: number; ascender: number; descender: number };
  featureTags: string[];            // GSUB/GPOS tags actually present
}

interface VariableAxis { tag: string; min: number; default: number; max: number }

interface TypographySettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  foreground: string;
  background: string;
  boxTheme: 'light' | 'dark';                 // Display Box only, independent of app theme
  variableAxisValues: Record<string, number>;
  enabledFeatures: string[];
  border: { enabled: boolean; color: string; thickness: number; opacity: number };
  shadow: { enabled: boolean; color: string; thickness: number; spread: number; density: number; angle: number };
}
```

State is held as `Record<FontAsset.id, { settings: TypographySettings; text: string }>`. It is keyed per font and never global, so switching fonts never wipes or bleeds settings.

---

## 10. Native Layer (`src-tauri`)

**Commands** (names illustrative):

| Command | Purpose |
|---|---|
| `pick_font_files()` | Opens the native dialog (extension filter is a convenience only) and returns paths |
| `read_font_file(path)` | Reads bytes and returns them as raw binary (use Tauri's binary IPC response rather than JSON-encoding bytes) |
| `cache_put(hash, sfnt)` / `cache_get(hash)` | Stores or retrieves decoded SFNT in the app-data directory |
| `save_font_record(asset)` / `list_font_records()` / `delete_font_record(id)` | Font library persistence |
| `save_settings(id, settings, text)` / `load_settings(id)` | Per-font typography settings and Display Box text |
| `clear_cache()` | Used by the Settings screen |

**Security and permissions**
- Prefer a custom `read_font_file` command over granting the webview broad filesystem scope. Only paths the user selected through the dialog are read.
- Keep Tauri capabilities minimal (dialog plus your own commands). No network permissions are required, which matches the "offline, no telemetry" promise.
- Never log font contents or user text.

**Storage layout**

```
<app-data>/
├── borno.db                 # fonts(id, family_key, display_name, hash, original_type, loaded_at, metadata_json)
│                            # settings(font_id, settings_json, text)
└── fonts/<hash>.sfnt        # decoded/normalized bytes
```

Deleting a font removes its row, its settings row **and** its cached bytes.

---

## 11. UI/UX and Design System

The approved mockup `borno-ui-design.html` is the source of truth. Where this document and the mockup disagree, the mockup wins.

### 11.1 Screens in this build

1. **Home**: launcher with a "Load Font" button and a grid of loaded fonts (each card self-renders its family name). No favorites or recents.
2. **Tester**: three-column layout.
   - **Top bar:** pill chips, one per loaded font, a filled dot marking the active one (not a dropdown); "+ Load Font" at the end; app theme toggle right-aligned. Hover/focus on a chip reveals a "×" to delete it.
   - **Center:** screen title, dismissible glyph-coverage banner, the Display Box (with its own Light/Dark segmented control in its toolbar), then the sample-text chip row. The "Reset to font's own name" chip is styled as the primary chip (accent border/text).
   - **Right panel (about 300px, fixed):** two tabs, **Controls** and **Info**. Controls holds size, line height, letter spacing, alignment, colors, then OpenType switches, then the variable-axis section (**absent from the DOM** for static fonts), then Border and Shadow sections. Info holds metadata rows in monospace and the embedding-permission notice.
3. **Compare**: one shared text input above 2–4 equal-width columns, each headed by font name and style in a monospace tag, with synced scrolling.
4. **Specimen/Waterfall**: the selected font only, stacked rows at a size ladder (12 → 96 px), each prefixed with a monospace size label.
5. **Settings**: app theme toggle, default sample-text language, clear cache.

The left icon rail (about 64px, fixed) holds the "Va" wordmark, Home/Tester/Compare/Specimen, a spacer, and Settings pinned at the bottom. Icons are monochrome line icons.

### 11.2 Interaction rules
- Display Box text and settings persist **per font** for the session and across launches.
- The Display Box scrolls and never truncates paragraph-length input.
- OpenType toggles, Border/Shadow enables and theme controls are **pill switches**, not checkboxes.
- Display Box light/dark is independent of the app chrome theme.

### 11.3 Color tokens

Dark is the default; light ("paper") swaps 1:1. Implement as CSS custom properties.

| Token | Dark | Light | Used for |
|---|---|---|---|
| `bg` | `#14161A` | `#E7E7E2` | app background |
| `panel` | `#1B1E24` | `#F2F1EC` | rail, top bar, side panel |
| `panel-2` | `#21242C` | `#FBFAF7` | chips, inputs, cards |
| `border` | `#2B2F38` | `#D6D4CB` | hairlines, chip/card borders |
| `text` | `#EDECE7` | `#201F1C` | primary text |
| `text-dim` | `#9A9CA5` | `#5B5A54` | secondary labels |
| `text-faint` | `#63666F` | `#8C8A80` | metadata, inactive icons |
| `accent` ("proof red") | `#C1443B` | `#B03A32` | primary actions, active chip, warning banner, switches |
| `accent-2` ("pencil blue") | `#6C8CBF` | `#3E5F8F` | informational only: variable-axis badge, guide lines |

Red means action/attention; blue means informational/measurement. Neither is decorative.

### 11.4 Typography and layout
- **Fraunces** (serif, italic for the wordmark): app name and screen titles.
- **Inter**: all UI chrome.
- **IBM Plex Mono**: only real numeric/data values (glyph count, units-per-em, version, size-ladder labels, active-font name in the Display Box toolbar, variable-axis values).
- Chips and switches are fully round. Cards and panels use an 8px radius. Rail, top bar and side panel have no radius. Borders are 1px low-contrast hairlines, with no drop shadows.

---

## 12. Testing Strategy

| Layer | Tool | What it covers |
|---|---|---|
| Rust unit | `cargo test` | Magic-byte sniffing; table parsing against Noto fixtures (Latin, Bengali, Devanagari, SC, Arabic); `name` table encodings (UTF-16BE and Mac Roman); WOFF2 → SFNT round-trip (valid magic bytes, sane table count); `cmap` coverage per script; `fvar` axes; feature tags |
| Frontend unit | Vitest | Stores (per-font isolation, delete fallback), `bidi.ts`, outline/shadow math, guide-line math |
| UI / rendering | Playwright (Chromium) | Display Box renders for Latin/Bengali/Devanagari/CJK/Arabic samples; RTL flips; guide-line positions; border and shadow layers present with expected computed styles |
| In-webview | `tauri-driver` (WebDriver) | Smoke tests inside the real Tauri webview |
| Manual QA | Checklist in-repo | **Required on all three OSes** for anything visual |

**Important limits:**
- Playwright's browser engines are **not** the same as Tauri's webviews. They are good for logic and layout, but they **cannot prove that `paint-order`, variable fonts or OpenType features render correctly on WebView2, WKWebView and WebKitGTK.** Those must be checked in the real webviews.
- `tauri-driver` support differs by platform (verify the current state in the Tauri docs; macOS WebDriver support has historically been missing). Where automation isn't available, rely on the manual checklist plus committed reference screenshots.
- CI should run `cargo test`, Vitest and `tauri build` on Windows, macOS and Linux runners for every PR, since this catches build breakage even where UI automation can't run.

**Manual QA checklist** (keep as a markdown file in the repo): one font per major script family (Latin, Cyrillic, Greek, Arabic, Hebrew, Devanagari, Bengali, Tamil, Thai, Han, Hangul, Japanese), one variable font, one font with ligatures, one font deliberately missing coverage for the typed script (confirm the warning fires), plus the Border/Shadow visual checks from §8.2 on each OS.

---

## 13. Risk Register

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | **Text border: `paint-order` on HTML text varies across WebView2 / WKWebView / WebKitGTK** | Stroke eats the glyph fill on some OSes | Spike before building (§8.2). Fallback to layered duplicate (§8.4 Option B). Structure the Display Box for a cheap swap (§8.5) |
| 2 | No maintained Rust WOFF/WOFF2 decoder suitable for WASM | Scenario 3 blocked | Check crate options before Scenario 3. Fall back to a native decode via a Tauri command |
| 3 | WebKitGTK version differences on Linux distros | Visual and feature differences | Document a minimum WebKitGTK version, test on at least two distros (one GTK-based, one Qt-based desktop) |
| 4 | Browsers fall back silently for missing glyphs | User thinks the font covers a script when it doesn't | Always check against `cmap` and warn (§7.2) |
| 5 | `name` table encoding mistakes | Garbled family or designer names | Decode per platform ID, test with both encodings |
| 6 | Engine ascent/descent differs from table values | Guide lines misaligned | Calibrate with `canvas.measureText` (§7.3) |
| 7 | `.ttc` not loadable by browsers | Collections fail | Extract a single face in Rust, or declare `.ttc` unsupported (§5.5) |
| 8 | Layered-duplicate drift (Option B) | Stroke offset from fill or caret | Single style hook, shared scroll container, visual regression test |
| 9 | Semi-transparent outline via Option C looks wrong | Wrong opacity on stacked shadows | Use Option A or B for translucent borders |
| 10 | Playwright doesn't test the real webviews | False confidence on rendering | Manual QA and committed reference screenshots per OS (§12) |
| 11 | Bundled-font licensing | License compliance | Bundle only OFL/permissive fonts. If any ship in the app, restore an in-app credits page (deferred Scenario 12) |

---

## 14. Appendix: Sample Texts for the "Insert Sample" Feature

Bundle as `public/sample_texts/*.json`, keyed by BCP-47 language tag, so chips insert instantly without a network call.

| Language | Sample |
|---|---|
| English (`en`) | The quick brown fox jumps over the lazy dog. |
| Spanish (`es`) | El veloz murciélago hindú comía feliz cardillo y kiwi. |
| Bengali (`bn`) | আমি বাংলায় গান গাই। |
| Hindi (`hi`) | सूर्य पूर्व दिशा से उदय होता है और पश्चिम में अस्त होता है। |
| Chinese – Simplified (`zh-Hans`) | 视频图像清晰，声音悦耳动听。 |
| Arabic (`ar`) | نص حكيم له سر قاطع وذو شأن عظيم مكتوب على ثوب أخضر ومغلف بجلد أزرق. |
| Japanese (`ja`) | いろはにほへと ちりぬるを わかよたれそ つねならむ |
| Russian (`ru`) | Съешь же ещё этих мягких французских булок, да выпей чаю. |
| Greek (`el`) | Ξεσκεπάζω την ψυχοφθόρα βδελυγμία. |
| Tamil (`ta`) | குழல் இனிது யாழிலினிது என்பதாகும். |

Prefer a genuine pangram where one is documented for the script; otherwise a short, well-known, public-domain sentence. Credit any source you didn't write yourself in `public/sample_texts/SOURCES.md`.
