# Borno Font Preview — Design System

> The source of truth for how Borno looks and behaves. If this file and the approved mockup (`borno-ui-design.html`) disagree, **the mockup wins**. Fix this file afterwards.
>
> Companion docs: `borno-technical-guide-tauri.md` (architecture) and `borno-roadmap.md` (build order).

---

## 1. Design intent

Borno exists so people can look closely at letterforms. The interface borrows from print and type-specimen culture (proofing sheets, baseline grids, a designer's red pencil) instead of a generic SaaS dashboard.

**Principles**

1. **The font is the hero.** Chrome stays quiet, flat and low-contrast so the Display Box is the loudest thing on screen.
2. **Two accents, one job each.** Red means action or attention. Blue means measurement or information. Neither is decorative.
3. **One signature device.** The dashed typographic guide lines (cap height, x-height, baseline, descender) appear only in the Display Box. Never reuse them as decoration.
4. **Flat, not floating.** 1px hairline borders, no drop shadows, no gradients.
5. **Independent themes.** The app theme and the Display Box background are separate controls. Testing a font on a dark background must not force a dark app, and vice versa.
6. **Absent beats disabled.** A control that doesn't apply (for example variable axes on a static font) does not exist in the DOM. It is not greyed out.
7. **Offline and quiet.** No spinners waiting on a network, no promotional surfaces, no telemetry prompts.

---

## 2. Design tokens

Implement as CSS custom properties on `:root`, with the light theme under `[data-theme="light"]`. Dark is the default.

### 2.1 Color

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--bg` | `#14161A` | `#E7E7E2` | App background |
| `--panel` | `#1B1E24` | `#F2F1EC` | Rail, top bar, side panel |
| `--panel-2` | `#21242C` | `#FBFAF7` | Chips, inputs, cards, Display Box toolbar |
| `--border` | `#2B2F38` | `#D6D4CB` | Hairlines, chip and card borders |
| `--text` | `#EDECE7` | `#201F1C` | Primary text |
| `--text-dim` | `#9A9CA5` | `#5B5A54` | Secondary labels |
| `--text-faint` | `#63666F` | `#8C8A80` | Metadata, inactive icons |
| `--accent` ("proof red") | `#C1443B` | `#B03A32` | Primary actions, active chip dot, switches, warning banner |
| `--accent-2` ("pencil blue") | `#6C8CBF` | `#3E5F8F` | Variable-axis badge, guide lines. Informational only |

**Display Box colors** are separate from the app tokens and user-editable:

| | Background | Text |
|---|---|---|
| Box dark (default) | `#0E0F12` | `#EDECE7` |
| Box light | `#FBFAF7` | `#201F1C` |

Washes: tinted fills use the accent mixed into transparent (for example `color-mix(in srgb, var(--accent) 16%, transparent)` for the active rail item and `14%` for the warning banner).

### 2.2 Contrast notes (approximate, verify with a contrast tool before release)

These ratios are my own estimates from the hex values. Confirm them with a real checker.

| Pair | Approx. ratio | Verdict |
|---|---|---|
| `--text` on `--bg` (dark) | high | Pass |
| `--text-dim` on `--bg` (dark) | ~6.6:1 | Pass |
| `--accent-2` on `--bg` (dark) | ~5.3:1 | Pass |
| `--accent` on `--bg` (dark) | ~3.6:1 | **Fails 4.5:1 for small text.** OK for icons, borders and large text only |
| `--text-faint` on `--bg` (dark) | ~3.2:1 | **Fails for text.** Use only for non-essential metadata and inactive icons (3:1 non-text minimum) |
| `--text-dim` on `--bg` (light) | ~5.6:1 | Pass |
| `--accent` on `--bg` (light) | ~4.8:1 | Pass |
| `--accent-2` on `--bg` (light) | ~5.2:1 | Pass |
| `--text-faint` on `--bg` (light) | ~2.8:1 | **Fails.** Same restriction as dark |
| White on `--accent` fill | ~5:1 | Pass (switches, selected segment) |

**Rules that follow**
- Never use `--text-faint` for text a user must read to complete a task.
- In dark theme, red chip and link **text** (such as the "Reset to font's own name" chip) is small text at ~3.6:1. Either lighten the red text token for dark theme, or accept it for a decorative-primary chip only if the label is also communicated by position and shape. Decide before release and record it here.
- Never convey state by color alone. The active chip has a filled dot, the active tab has an underline, the active segment is filled.

### 2.3 Typography

| Role | Family | Used for |
|---|---|---|
| Voice | **Fraunces** (serif; italic for the wordmark) | App name "Va", screen titles |
| Interface | **Inter** | Labels, buttons, chip text, body copy |
| Data | **IBM Plex Mono** | Real numeric/data values only: glyph count, units per em, version, size-ladder labels, active font name in the Display Box toolbar, slider readouts, guide-line labels |

Bundle all three locally. The app must not request fonts over the network.

| Style | Size / weight | Used for |
|---|---|---|
| Screen title | Fraunces 22px / 400 | "Tester", "Compare", "Specimen" |
| Section label | Inter 11px / 400, letter-spacing .04em, `--text-faint` | "Type", "Colour", "OpenType" in the side panel |
| Control label | Inter 12px / 400, `--text-dim` | Slider and switch labels |
| Body / chrome | Inter 13px / 400 | Default UI text |
| Data value | Plex Mono 12px / 400 | Readouts such as `56 px`, `1.20`, `45°` |
| Guide-line label | Plex Mono 11px, `--accent-2` | "cap height", "x-height", "baseline", "descender" |

- Two weights only: 400 and 500. No bold-heavy UI.
- Minimum text size is 11px.
- Sentence case everywhere. Mono is **never** used just to look "technical". It is for values that benefit from tabular figures.

### 2.4 Spacing, shape and motion

| Token | Value | Notes |
|---|---|---|
| Base unit | 4px | Spacing in multiples of 4 |
| Pill radius | fully round (≥14px) | Chips, switches, segmented controls |
| Card / panel radius | 8px | Display Box, cards, banners |
| Structural radius | 0 | Rail, top bar, side panel |
| Border | 1px solid `--border` | Hairlines everywhere. No shadows |
| Motion | 150ms ease-out | Switch knob, hover color changes only. Respect `prefers-reduced-motion` |

Elevation: none. There are no floating layers in v1. If a popover or dialog is ever added, give it a 1px border and a flat `--panel-2` fill rather than a shadow.

### 2.5 Reference CSS

```css
:root {
  --bg:#14161A; --panel:#1B1E24; --panel-2:#21242C; --border:#2B2F38;
  --text:#EDECE7; --text-dim:#9A9CA5; --text-faint:#63666F;
  --accent:#C1443B; --accent-2:#6C8CBF;
  --radius-card:8px; --radius-pill:999px;
  --font-voice:"Fraunces",Georgia,serif;
  --font-ui:"Inter",system-ui,sans-serif;
  --font-data:"IBM Plex Mono",ui-monospace,monospace;
}
[data-theme="light"] {
  --bg:#E7E7E2; --panel:#F2F1EC; --panel-2:#FBFAF7; --border:#D6D4CB;
  --text:#201F1C; --text-dim:#5B5A54; --text-faint:#8C8A80;
  --accent:#B03A32; --accent-2:#3E5F8F;
}
```

---

## 3. Layout

```
┌────┬─────────────────────────────────────────────┐
│    │ Top bar: font chips …            ☀  ⓘ       │
│ R  ├───────────────────────────────┬─────────────┤
│ A  │ Title                         │ Controls │ Info │
│ I  │ [Banner when triggered]       │             │
│ L  │ ┌ Display Box ────────────┐   │ side panel  │
│    │ │ toolbar: font · Light|Dark│  │ (fixed)     │
│    │ │ text + guide lines       │  │             │
│    │ └──────────────────────────┘  │             │
│    │ sample chips                  │             │
└────┴───────────────────────────────┴─────────────┘
```

| Region | Size | Notes |
|---|---|---|
| Left rail | ~64px wide (52px in the compact mockup) | Fixed. Wordmark "Va" at top, Home, Tester, Compare, Specimen, spacer, Settings pinned at the bottom |
| Top bar | ~52px tall | Font chips, "+ Load font", app theme toggle and info shortcut right-aligned. Wraps if there are many fonts |
| Side panel | ~300px wide (228px in the compact mockup) | Fixed width. Two tabs (Controls, Info), only one visible at a time, so the width never jumps |
| Stage | Flexible | Title, banner, Display Box, sample chips |

- **Minimum window size (proposed):** 960 × 640. Below the width where the panel and stage no longer fit, don't reflow to mobile. Enforce the minimum in the Tauri window config.
- The rail never collapses. Screen switching never requires a "back" action.
- The side panel is a single fixed-width panel with tabs, not two stacked collapsible drawers. This avoids layout jumps.

---

## 4. Components

### 4.1 Rail item
- 36 × 36px hit area, 8px radius, 20px monochrome line icon (stroke, never filled, never emoji).
- Default icon: `--text-faint`. Hover: `--text-dim`. Active: `--accent` icon on an accent wash (16%).
- Each item has an accessible name and a tooltip.

### 4.2 Chip (pill)
- Height 28px, horizontal padding 12px, 1px `--border`, `--panel-2` fill, 12px text.
- Font chips show a status dot. **Active:** filled `--accent` dot and `--text` label. **Inactive:** hollow dot and `--text-dim` label.
- A small "×" appears on hover and keyboard focus to remove the font. Removing is immediate and discards that font's stored settings.
- "+ Load font": dashed border, sits at the end of the chip row.
- **Primary sample chip** ("Reset to font's own name"): accent border and text. All other sample chips use the neutral style. Exactly one primary chip per row.

### 4.3 Pill switch
- Track 30 × 18px, knob 14px. Off: `--border` track, `--text` knob. On: `--accent` track, white knob.
- A real `button` with `role="switch"` and `aria-checked`, plus an accessible name. Never a checkbox.
- Used for OpenType features, Border and Shadow enables, and the app theme toggle in Settings.

### 4.4 Segmented control
- Pill outline, options separated by the same hairline. Selected option: `--accent` fill with white text.
- Used for the Display Box Light/Dark control and text alignment (icon-only, each with an accessible name).

### 4.5 Slider row
- Label left (`--text-dim`, 12px), mono value readout right (`--text`), full-width track underneath.
- Always round displayed values (`56 px`, `1.20`, `45°`). Slider `step` set so the input itself emits clean numbers.
- Show units in the readout, not in the label.

### 4.6 Color swatch
- 22px circle with a 1px border, opens the color picker. Swatches for text color, background, border color and shadow color all use the same pattern.

### 4.7 Tabs (side panel)
- Two equal-width text tabs. Active: `--text` label with a 2px `--accent` bottom border. Inactive: `--text-faint`.

### 4.8 Banner (glyph-coverage warning)
- Accent wash (14%) with a 1px `--accent` border, 8px radius, warning icon, one line of copy, and a dismiss "×".
- Dismissal is **not permanent**: the banner returns when new unsupported text is entered or the font changes.
- This is the only place outside chips and switches where the accent is used for emphasis.

### 4.9 Display Box
- 8px radius, 1px border. A toolbar strip on `--panel-2` holds the active font family name (mono, `--text-dim`) on the left and the Light/Dark segmented control on the right.
- The text area is editable, scrolls instead of truncating, and renders in the loaded font with no generic fallback listed.
- Paste inserts **plain text only**.
- Guide lines are an SVG layer **behind** the text (see 4.10).
- Border (stroke) and Shadow effects render here only. Layer order: shadow, then stroke, then fill.

### 4.10 Guide lines
- Four dashed lines (`4 4` dash, 1px, ~70% opacity) in `--accent-2`, each with an 11px mono label right-aligned just above the line.
- Order top to bottom: cap height, x-height, baseline, descender.
- Recalculated whenever font size, line height or font changes. Only the first line of text is annotated.

### 4.11 Info row
- Label (`--text-dim`) left, value in mono right. The variable-font flag is a small pill badge in `--accent-2` with the text "fvar". The embedding-permission note sits below the rows with an info icon.

### 4.12 Cards (Home)
- `--panel-2` fill, 1px border, 8px radius. The font's family name renders **in its own typeface** at ~24px (this is the thumbnail, so no bitmap generation). Meta line in mono. A "Load a font to start" empty card uses a dashed border.

---

## 5. Screens

| Screen | Contents |
|---|---|
| **Home** | Title "Font library", "+ Load font" top right, grid of loaded-font cards. Clicking a card opens the Tester with that font selected. No favorites, recents or thumbnails in v1 |
| **Tester** | Top bar of font chips, Display Box, sample-chip row, side panel (Controls and Info). Controls order: Type (size, line height, letter spacing, align), Colour, OpenType, Variable axes (only if `fvar`), Border, Shadow |
| **Compare** | One shared text input above 2–4 equal-width columns. Each column is headed by "Family · Style" in a mono tag. Scrolling is synced |
| **Specimen** | Selected font only, stacked rows at a size ladder (12 → 96px), each prefixed with its size in mono |
| **Settings** | App theme, default sample-text language, clear cache. Short note that the app works offline with no telemetry |

**Border and Shadow sections** show only a switch until enabled. Enabling reveals: Border (color, thickness 0–12px, opacity), Shadow (color, thickness/blur, spread, density, angle).

---

## 6. Interaction and states

| State | Treatment |
|---|---|
| Hover | Slight color step toward `--text`. No movement or scale |
| Focus (keyboard) | 2px `--accent-2` outline with 2px offset on every interactive element. Never remove it |
| Active / pressed | Same as hover. No transforms |
| Selected | Filled dot, underline or filled segment (never color alone) |
| Disabled | Avoid. Prefer keeping controls enabled and responding when used. If a control truly can't apply, omit it from the DOM |
| Empty | "Load a font to get started" with a single "Load font" action |
| Error | One sentence: what happened, then what to do. For example "That file isn't a font we recognize. Try a .ttf, .otf, .woff, or .woff2" |

**Persistence:** each font keeps its own Display Box text and settings (size, spacing, colors, axes, features, border, shadow). Switching fonts never carries settings across.

**Keyboard:** every control is reachable by Tab. Chips activate with Enter or Space. Delete removes the focused font chip. Escape dismisses the banner when focused.

---

## 7. Accessibility

- All icon-only buttons have an accessible name.
- The Display Box has an accessible name and keeps native caret, selection and IME behavior. If a layered rendering technique is used for the border effect, mark the duplicate layers `aria-hidden` so they are not read twice.
- Text direction follows the typed text (`dir="auto"` or detected), not the app locale.
- App chrome uses `rem` units so it can respond to scaling. The Display Box keeps the user's explicit pixel size.
- Respect `prefers-reduced-motion` and `prefers-color-scheme` for the initial app theme.
- Meet WCAG AA contrast for all required text and 3:1 for icons and control boundaries (see §2.2 for the known exceptions to resolve).

---

## 8. Copy and voice

- Sentence case for buttons, headings, tabs, labels and menu items.
- No terminal punctuation on labels and headings. Helper text and empty-state body copy end with a period.
- Buttons are verb-first, 1–3 words: "Load font", "Clear cache".
- Use "your" for the user's things ("Your fonts"), never "my".
- No "please", "successfully", "simply" or "just". No exclamation marks.
- Warning copy example: "This font does not include glyphs for 6 characters — showing fallback".
- User-supplied strings (font names, file names, pasted text) are always displayed as plain text, never interpreted as markup.

---

## 9. Iconography

- Monochrome outline icons, 1.5px stroke, 16–20px. The mockup uses the Tabler outline set (`home`, `typography`, `columns`, `ruler-2`, `settings`, `sun`/`moon`, `info-circle`, `alert-triangle`, `plus`, `x`, `align-*`). Bundle the icons locally so the app never needs the network.
- No filled icons, no emoji, no multi-color icons.

---

## 10. Do and don't

| Do | Don't |
|---|---|
| Keep red for actions and warnings, blue for measurement | Use either accent as decoration |
| Draw guide lines only inside the Display Box | Reuse the dashed-line motif elsewhere |
| Omit controls that don't apply | Grey out variable axes on static fonts |
| Show a fallback warning from real `cmap` data | Let missing glyphs silently render in a fallback font |
| Keep the Display Box theme independent of the app theme | Tie them together |
| Use mono for real data values | Use mono for labels to look technical |
| Render the family name in its own typeface on cards | Generate bitmap thumbnails |
| Use 1px hairlines | Add shadows or gradients |

---

## 11. Open decisions

Implementation baseline for scenarios 0–2:
- Minimum window is 960 × 640, with the persistent 64px rail and fixed side panel.
- Required labels and inactive icons use `--text-dim`, not low-contrast `--text-faint`.
- Small action text uses a separate dark-theme `--action-text: #ED9188`; action
  borders/fills retain the approved `--accent`. Light theme uses `#B03A32`.
- Focus rings use the proposed 2px `--accent-2` outline with a 2px offset.
- Initial theme respects the OS's explicit light preference, otherwise dark.
- UI fonts are bundled offline with full OFL licenses and credits in Settings.
  This limited license surface is restored as required by the technical guide;
  the general About dialog remains deferred.
- Display Box guide/focus blue is scoped to the box's own theme, so changing
  chrome cannot make guides low-contrast on an independently themed preview.
- Box Light/Dark buttons apply the corresponding foreground/background presets.
  Independent colour pickers can override either afterwards; app theme never
  resets them.

| # | Decision | Owner |
|---|---|---|
| 1 | Accessible red for small text in dark theme (§2.2) | Design |
| 2 | Final minimum window size (proposed 960 × 640) | Product |
| 3 | Whether Home stays a simple grid or regains favorites and recents later | Product |
| 4 | Focus-ring treatment (proposed `--accent-2`, 2px, 2px offset) | Design |
| 5 | Light-theme `--text-faint` is below 3:1. Darken it or restrict its use | Design |
