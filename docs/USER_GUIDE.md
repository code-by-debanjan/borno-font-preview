# Borno Font Preview · User Guide

**From your first font to a finished proof.**

Borno is an offline desktop app for previewing font files without installing
them system-wide. This guide covers the current v0.1.0 feature set.

[Download the app](https://github.com/code-by-debanjan/font-tester-web/releases/tag/v0.1.0) ·
[Back to the README](../README.md) ·
[Get help](https://github.com/code-by-debanjan/font-tester-web/issues)

![The Borno Tester showing a live font preview on the left and independently scrollable controls on the right](evidence/effects-light-windows-webview2.png)

*Screenshots in this guide were captured in the real Windows desktop webview,
not a browser mockup. Fonts shown are examples, not a bundled user library.*

## In this guide

1. [Install and open Borno](#1-install-and-open-borno)
2. [Create your first preview](#2-create-your-first-preview)
3. [Find your way around](#3-find-your-way-around)
4. [Adjust text and colours](#4-adjust-text-and-colours)
5. [Try languages and samples](#5-try-languages-and-samples)
6. [Explore advanced typography](#6-explore-advanced-typography)
7. [Add a border and shadow](#7-add-a-border-and-shadow)
8. [Compare fonts and read a specimen](#8-compare-fonts-and-read-a-specimen)
9. [Inspect font information](#9-inspect-font-information)
10. [Manage your library and settings](#10-manage-your-library-and-settings)
11. [Saving and local data](#saving-and-local-data)
12. [Troubleshooting](#troubleshooting)

---

## 1. Install and open Borno

### Choose the right Windows download

Visit the [v0.1.0 release page](https://github.com/code-by-debanjan/font-tester-web/releases/tag/v0.1.0)
and expand **Assets**.

| File ending | Choose it when… |
|---|---|
| `x64-setup.exe` | You want the normal installer. **Recommended for most users.** |
| `x64_en-US.msi` | You specifically need an MSI installation package. |
| `windows-x64_portable.zip` | You prefer to extract and run Borno without its installer. |
| `source.zip` / `source.tar.gz` | You want source code, not a ready-to-run app. |
| `.wixpdb` | You are investigating installer internals. This is not a runnable app. |
| `SHA256SUMS.txt` | You want to check a downloaded file's integrity. |

**Installer:** run either the EXE or MSI and follow its prompts. You do not need
to install both. Open Borno after installation.

**Portable ZIP:** extract the entire archive to a folder you can access, then
open `borno.exe`. Do not run it from inside the ZIP. Its library still saves in
your operating system's app-data folder, not alongside the executable.

> **Runtime and trust**
>
> Borno needs Microsoft Edge WebView2. The installer can obtain the runtime
> when needed, which may require internet access during setup. For the portable
> build, install the runtime from
> [Microsoft's WebView2 page](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)
> if it is missing.
>
> Current packages are unsigned, so Windows may show an unknown-publisher
> warning. Only use downloads you trust; do not disable your computer's security
> protections to install Borno.

<details>
<summary><strong>Optional: verify a download on Windows</strong></summary>

Download `SHA256SUMS.txt` from the same release. In PowerShell, run:

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath "C:\Downloads\your-downloaded-file.exe"
```

Replace the example path with the actual file. Compare the result with the
entry for that exact filename in `SHA256SUMS.txt`; letter case does not matter.
If the values differ, do not run the file. Download it again from the release page.

</details>

### Other platforms

Linux x64 packages have been built but are **not attached to v0.1.0 yet**.
Native Linux rendering and input qualification are still pending. There is
currently no published macOS installer. Do not download source archives expecting
them to work as installers.

## 2. Create your first preview

1. Open Borno and click **+ Load font**.
2. In the file picker, select one or more fonts and open them.
3. Borno opens **Tester** and shows the newly selected font.
4. Click the large **Display Box** and type or paste a short proof:

   ```text
   The quick brown fox jumps over the lazy dog.
   Hamburgefonts 0123456789
   ```

5. Move the **Font size** slider in the right-hand **Controls** tab.
6. Load another font, then click the font-name chips along the top to switch.

**What happens to the files?** Borno stores a local copy for its own library;
it does not install the font for other applications. Loading the same file
content again selects the existing library entry instead of duplicating it.
Different files can share a family name, so two chips may have the same label.
Use **Info → File** to distinguish them.

| Supported | Not supported | Size limit |
|---|---|---|
| `.ttf`, `.otf`, `.woff`, `.woff2` | `.ttc` font collections | 64 MiB for both original and decoded font data |

Cancelling the picker leaves your current preview unchanged. If a batch contains
a bad file, preceding successful imports remain in your library; the error
message explains the failure.

## 3. Find your way around

The left navigation rail contains five screens. Hover a navigation icon to
identify its destination.

| Screen | Use it for |
|---|---|
| **Home** | Browse your loaded font cards. Each card previews its own font. |
| **Tester** | Edit your proof and explore the active font's controls and information. |
| **Compare** | Look at two to four fonts using the same text. |
| **Specimen** | See the active font and its Tester text at a fixed ladder of sizes. |
| **Settings** | Change the app theme, choose a preferred sample language, clear cache, and read font credits. |

In Tester, there are three independently scrollable areas:

- **The Display Box:** scroll inside the text field for long proofs.
- **The main stage:** scroll to reach the sample buttons below the preview.
- **The right panel:** scroll to reach Border, Shadow, OpenType, and variable axes.

The top font chips and the **Controls / Info** tabs remain available while you
scroll their respective content areas.

## 4. Adjust text and colours

Open **Tester → Controls**.

| Control | What it changes | Range / choices |
|---|---|---|
| **Font size** | The size of the preview text | 8–200 px |
| **Line height** | Space between successive lines, relative to font size | 0.80–3.00 |
| **Letter spacing** | Extra space between characters | −5–20 px |
| **Alignment** | Position and distribution of the text | Left, Center, Right, Justify |
| **Text colour** | The letter fill colour | Colour picker |
| **Background colour** | The Display Box background | Colour picker |

Click a colour swatch to open its picker. Type directly in the Display Box to
change the proof; it is plain text, so pasted markup is not rendered as HTML.

### Two themes, two different jobs

- **Light app theme**, in the top bar or Settings, changes the surrounding interface.
- **Light / Dark** inside the Display Box changes the preview's colour preset only.

Choosing a Display Box preset **replaces custom text and background colours**.
Changing the app theme does not replace your preview colours.

### Read the reference guides

The blue dashed guides mark:

| Guide | Meaning |
|---|---|
| **Cap height** | Approximate top of capital letters |
| **x-height** | Approximate height of lowercase letters such as “x” |
| **Baseline** | The line letters sit on |
| **Descender** | Reference for strokes falling below the baseline |

Guides belong to the **first line**, not every line. They move with text
scrolling. They are measurement aids, not a guarantee that every glyph or script
fits between those lines. Variable-weight changes are measured; other variable
axes can alter metrics beyond the guide measurement's current support.

## 5. Try languages and samples

Below the Display Box, choose a sample button:

**English · Spanish · Bengali · Hindi · Chinese · Arabic · Japanese · Russian · Greek · Tamil**

| Action | Result |
|---|---|
| A language button | Replaces the proof with that language's bundled sample and sets its language hint |
| **Reset to font's own name** | Replaces the proof with the selected font's family name; does not reset controls |
| **Insert Lorem Ipsum** | Replaces the proof with a Latin placeholder paragraph |
| **Insert glyph grid** | Replaces the proof with an ASCII character preset, not the font's full glyph set |

> **Samples replace text; they do not append it.** Copy a custom proof elsewhere
> before replacing it if you want to keep another version.

Under **Settings → Default sample language**, choose the sample you want listed
first. This preference does not translate the interface or automatically replace
existing text.

### Direction and fallback

Borno chooses left-to-right or right-to-left direction using the first strong
letter in the proof. Alignment is a separate control: a right-to-left paragraph
can still have **Left** alignment selected.

If the font lacks characters in the current text, Borno displays a
**“showing fallback”** warning. Those characters may be drawn by another font;
they are not evidence that the selected font supports them.

- Choose a font with the script coverage you need.
- Edit out unsupported characters for a coverage-specific proof.
- Dismiss the warning with its close button, or focus it and press **Escape**.
  A changed proof or font can make the warning appear again.

![An Arabic proof with joined letters, wrapped lines, text effects, and the font's own preview name](evidence/effects-arabic-windows-webview2.png)

*Arabic direction follows the text; paragraph alignment is independent. A
script-specific font subset can still lack punctuation from a sample.*

## 6. Explore advanced typography

Scroll down the **Controls** panel.

### Variable axes

A variable font can contain sliders such as:

- **`wght`** — weight, commonly from lighter to bolder.
- **`wdth`** — width, commonly from narrower to wider.
- Other tags supplied by that font.

Each slider uses the font's own minimum, default, and maximum values. Not every
font offers the same axes or ranges. **Static fonts do not show this section.**

### OpenType features

Available switches may include ligatures, kerning, small capitals, tabular
figures, oldstyle figures, stylistic sets, or character variants.

Only supported optional features appear. A switch may seem to do nothing if
your current proof has no characters affected by that feature.

Try these proofs when the corresponding option exists:

| Feature | Try typing |
|---|---|
| Standard or discretionary ligatures | `office affinity ffi fi fl` |
| Small capitals | `Typography in context` |
| Tabular or oldstyle figures | `0123456789 1111 8888` |
| Slashed zero | `O0 O0 1000` |

Axis and feature choices are remembered per font. The app leaves unmodified
script-shaping features at the rendering engine's defaults.

## 7. Add a border and shadow

These effects apply to the **Tester Display Box**. Each has a switch; its
detailed controls appear only when enabled.

![Bold text with a translucent red border, intact foreground fill, and a dark Display Box](evidence/effects-windows-webview2.png)

### Border: an outline around the letters

1. Turn **Border** on.
2. Choose **Border colour**.
3. Adjust **Border thickness** from **0 to 12 px**.
4. Adjust **Border opacity** from **0% to 100%**.

The outline sits behind the letter fill. Colour and opacity are independent of
the text colour. Start with a thin outline: very thick borders can grow into
small enclosed spaces in letters such as “e” and “a”.

### Shadow: depth and direction

1. Turn **Shadow** on.
2. Choose **Shadow colour**.
3. Use the controls below to position and soften it.

| Control | Meaning | Range |
|---|---|---|
| **Shadow thickness** | Blur radius: low is sharp, high is soft | 0–40 px |
| **Shadow spread** | Distance from the text, not outline expansion | 0–40 px |
| **Shadow density** | Opacity: low is faint, high is solid | 0–100% |
| **Shadow angle** | Direction, clockwise from the right | 0–360 degrees |

**Angle reference:** 0° right · 90° down · 180° left · 270° up · 360° right.

For an easy first experiment, use a light Display Box background, dark text,
a dark shadow, and a modest spread. This makes the shadow easier to see.

Border and Shadow can be enabled together. The order is **shadow → border →
text fill**. Turning either effect off hides it without resetting its values;
turning both off returns to the ordinary text preview.

## 8. Compare fonts and read a specimen

### Compare: choose between candidates

1. Load at least **two fonts**.
2. Open **Compare** from the left rail.
3. Use the font chips in that screen to select **two to four fonts**.
4. Type into **Shared comparison text**.
5. Scroll the comparison area: all columns move together.

The first four loaded fonts are selected initially. To add a fifth candidate,
deselect one of the existing four first. With fewer than two selected, the
screen asks you to select more.

**Compare has its own temporary proof.** It does not edit Tester text or copy
Tester typography, colours, axes, or effects. Its proof and selection reset when
the screen is remounted, such as after navigating away and back.

### Specimen: judge readability at different sizes

1. In **Tester**, select the font and enter the text you want to inspect.
2. Open **Specimen**.
3. Read the same proof at:

   **12 · 16 · 20 · 24 · 32 · 40 · 48 · 56 · 64 · 72 · 96 px**

Specimen uses the active font's saved Tester text, language, colours, spacing,
line-height ratio, alignment, axes, and feature choices. It replaces the font
size with the ladder values. It does **not** render Tester border or shadow.
Return to Tester to edit the text.

## 9. Inspect font information

In Tester, choose **Info** at the top of the right panel.

Depending on what the file contains, you will see family, style, version,
designer, manufacturer, units per em, glyph count, filename, and format.
The **fvar** badge identifies a variable font.

Some fields may be absent because the font did not provide them. If embedding
permission flags are present, Borno shows a notice. **Always check the font's
actual licence before embedding or redistributing it**; metadata is not legal advice.

## 10. Manage your library and settings

### Switch fonts

Click a chip along the top, or choose a font card on **Home**. The selected font
becomes active for Tester and Specimen. Its saved proof and controls are restored.

### Remove a font

Hover over or keyboard-focus a font chip to reveal its remove button, then click
it. Alternatively, focus the chip and press **Delete**.

> **Removal has no confirmation or built-in undo.** It deletes the library copy,
> that font's proof and settings, and its decoded cache. It does not delete the
> original font file you selected from disk. Re-importing that file does not
> recover the removed proof or settings.

Removing the active font selects another remaining font. Removing the last one
returns to the empty state.

### Clear cache, not the library

Open **Settings → Clear cache** to remove decoded font data that can be generated
again. This preserves your loaded fonts, text, settings, and preferences.
It is **not** a reset-all or delete-all command.

### Credits and theme

Settings also provides the app theme switch, default sample-language preference,
and licences for the bundled interface fonts.

## Saving and local data

You do not need to press Save. Borno saves library data and per-font changes
locally and waits for queued saves when you close normally.

| Remembered locally | Not a saved workspace feature |
|---|---|
| Loaded font files and metadata | Compare proof and selected comparison fonts |
| Each font's Tester text and language hint | Screen scroll positions across app restarts |
| Typography, colours, axes, and OpenType choices | Separate saved versions of a proof |
| Border and shadow values | A cloud-synced library |
| App theme and preferred sample language | Exported image, PDF, or specimen files |

**On Windows**, the normal app stores its database and decoded-font cache under
`%APPDATA%\com.borno.fontpreview`. The native validation profile used by
developers is separate. Portable and installed normal builds use the normal
application identity rather than storing data beside the executable.

- Normal previewing works offline and has no telemetry or ads.
- Loading a font does not install it system-wide.
- **Clear cache** preserves original library data.
- Removing an individual font removes its associated saved proof and settings.
- There is no in-app library backup/restore tool. Do not edit the database while
  the app is running. Keep your original fonts and important proof text backed up.

If saving fails, an error is shown. Normal close can be blocked while a save
error remains. Dismissing the message does not fix the underlying problem:
check available space and permissions, make a setting change to retry, and close
normally after the issue is resolved.

## Troubleshooting

| What you notice | What to try |
|---|---|
| **Windows shows an unknown publisher** | Current packages are unsigned. Confirm the official release URL and checksum before deciding whether to run them. |
| **The portable app cannot start or reports a missing runtime** | Extract the whole ZIP and install Microsoft Edge WebView2 if missing. |
| **The file picker says the native dialog requires the desktop app** | You are using the browser development UI. Open the desktop app instead. |
| **A font will not load** | Use a supported standalone font, not a TTC collection. Check for damaged files and the 64 MiB original/decoded limits. |
| **Two font chips have the same name** | Different files can share a family name. Open Info and check the filename and style. |
| **A warning says “showing fallback”** | Some proof characters are absent from the selected font. Choose a matching font or adjust the proof. |
| **Arabic is right-to-left but sits on the left** | Direction and alignment are independent. Choose **Right** alignment if that is what you want. |
| **Variable axes or OpenType switches are missing** | The font may not contain them. Scroll the Controls panel; a static font has no axes. |
| **An OpenType switch appears to do nothing** | Try text affected by that feature; not every character changes. |
| **The shadow is hard to see** | Check that it is enabled and density is above 0%. Try a contrasting shadow colour and background. |
| **My custom colours changed** | Display Box Light/Dark buttons apply presets and replace custom preview colours. |
| **My text disappeared after a sample click** | Samples replace the proof. Reset returns the font name, not the previous custom text. |
| **I cannot find an effect control** | Scroll the right panel and enable the Border or Shadow switch to reveal its controls. |
| **Compare shows no columns** | Load at least two fonts, then select two to four within Compare. |
| **The app reports a save error or will not close normally** | Check storage space and app-data permissions. Change a setting to retry saving after fixing the cause. |

### Report a problem

Open a [GitHub issue](https://github.com/code-by-debanjan/font-tester-web/issues)
with your app version, operating system, exact steps, and the visible error.
A screenshot is useful if you are comfortable sharing it.

Do not attach private proof text or restricted font files. Describe the font's
name, format, and source instead, or reproduce the issue with a redistributable font.

### Current boundaries

There is no full glyph browser, export workflow, favourites, recents, or cloud
sync. The ASCII glyph preset does not list all glyphs in a font. Windows native
rendering has been exercised; macOS/Linux native validation, broader IME checks,
and assistive-technology qualification are not complete.

---

[Back to the top](#borno-font-preview--user-guide) · [Back to the README](../README.md)
