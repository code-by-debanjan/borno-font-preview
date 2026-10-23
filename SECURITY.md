# Security Policy

Borno Font Preview is an offline desktop app (Tauri + Rust + web frontend) that opens font files from your disk. Those files are untrusted input, and this document explains how to report a vulnerability and how the project defends against the most likely ones.

> **Maintainers: fill in every `TODO` before the first public release.** This file contains proposed defaults (timelines, limits, versions) that you should confirm or change.

---

## 1. Reporting a vulnerability

**Please do not open a public issue for security problems.**

Report privately using either:

1. **GitHub private vulnerability reporting** (Security tab → "Report a vulnerability"). *TODO: enable this in the repository settings.*
2. **Email:** `TODO: security@your-domain.example` (include "Borno security" in the subject).

Please include:
- The affected version and operating system (and webview version if known: WebView2, WKWebView, or WebKitGTK).
- Steps to reproduce, ideally with the font file or input that triggers it. If the file is sensitive, say so and we'll arrange a private transfer.
- The impact you believe it has (crash, code execution, file read, data exposure, and so on).
- Whether you intend to publish, and any deadline you're working to.

**What to expect (proposed targets, adjust to what you can honor):**

| Step | Target |
|---|---|
| Acknowledge your report | Within 3 business days |
| Initial assessment and severity | Within 10 business days |
| Fix or mitigation for high/critical issues | Within 30 days, where feasible |
| Public disclosure | Coordinated with you, by default no later than 90 days after the report |

We credit reporters in the release notes and advisory unless you ask us not to.

**Safe harbor:** research that follows this policy, stays within your own machine and accounts, and avoids harming other users or their data will be treated as good-faith. We will not pursue action against it. *TODO: have this wording reviewed by whoever owns legal for the project.*

---

## 2. Supported versions

| Version | Supported |
|---|---|
| Latest release | Yes |
| Previous minor release | Security fixes only, *TODO: confirm* |
| Older versions | No |

*TODO: update when a versioning scheme is chosen.* Until a stable 1.0 exists, only the latest release is supported.

---

## 3. What the app promises

These are the security-relevant claims the project makes. A bug that breaks one is a security bug.

1. **No network access at runtime.** The app makes no outbound connections, has no telemetry, no analytics and no auto-fetching of fonts, icons or scripts.
2. **Read-only use of your font files.** The app reads font files you select. It never modifies or deletes the originals.
3. **No code execution from fonts or text.** Font files and pasted text are treated as data only.
4. **Local storage only.** Cached fonts, parsed metadata and per-font settings live in the app's own data directory and nowhere else.
5. **Fonts are never installed system-wide.**

---

## 4. Threat model

### 4.1 Assets
- The user's files and filesystem (outside the app's data directory).
- The integrity of the app and its update/distribution path.
- The user's privacy: file paths, file names, font names and any text typed into the Display Box.

### 4.2 Trust boundaries

```
Untrusted input                    Trusted
─────────────────                  ──────────────────────────────
Font file bytes ──┐
Font name strings ├──► borno-core (Rust/WASM, in a Web Worker) ──► UI (webview)
Pasted text ──────┘                                                  │
                                                                     ▼ invoke()
                                                          src-tauri (Rust, native)
                                                          └─ filesystem, cache, SQLite
```

The webview and the font parser are treated as **less trusted** than the native Rust layer. Anything crossing from the webview to native code (`invoke()` calls) is validated as hostile.

### 4.3 Main threats and mitigations

| # | Threat | Mitigation |
|---|---|---|
| T1 | **Malicious or malformed font** crafted to crash or exploit the parser or the browser's font engine | Parsing is in memory-safe Rust. The browser's own font sanitizer also validates fonts before rendering. Parsing runs in a Web Worker so a failure can't freeze the UI. Parser fuzzing in CI (see §6.3). Bounds-checked table reads only |
| T2 | **Decompression bomb**: a small WOFF/WOFF2 that inflates to gigabytes | Cap input size and **decompressed output size** before and during decode. Abort on limit. Proposed defaults: 50 MB input, 200 MB decompressed. *TODO: confirm limits* |
| T3 | **Resource exhaustion**: huge table counts, deeply nested or looping structures, enormous `cmap` | Hard limits on table count, glyph count and recursion. Reject files whose table offsets or lengths exceed the file |
| T4 | **Path traversal or arbitrary file read** through the native `read_font_file` command | The command only accepts paths previously returned by the native file dialog in the same session (held in Rust state). Paths are canonicalized, must be regular files, and are size-checked. No generic filesystem scope is granted to the webview |
| T5 | **Cache tampering or traversal** in the app data directory | Cache entries are named by content hash (hex only). Hash is re-verified on read. Never build a path from a font name or any user string |
| T6 | **Script or markup injection** through font names, file names or pasted text (stored XSS inside the webview) | All user and font-derived strings are rendered as text (`textContent`), never as HTML. No `dangerouslySetInnerHTML` or `innerHTML` with these values. Paste is plain-text only |
| T7 | **CSS injection** through the font family string | Family keys are generated by the app as `[a-z0-9_-]` only (sanitized file stem + hash). Styles are applied through the CSSOM, never by concatenating untrusted strings into style text |
| T8 | **SQL injection** in the local database | Parameterized queries only. No string-built SQL |
| T9 | **Webview compromise leading to native access** | Minimal Tauri capabilities (see §5.1). Strict Content Security Policy. Native commands validate every argument. No remote content is ever loaded |
| T10 | **Supply-chain attack** via Rust crates, npm packages or CI | Locked dependencies, audit tooling, pinned CI actions, signed releases (see §6) |
| T11 | **Tampered installer or update** | Code signing, notarization, published checksums and, if the updater is used, signed update bundles (see §7) |
| T12 | **Sensitive data leakage** through logs, crash reports or error messages | No telemetry. Logs never contain font bytes or typed text. Error messages avoid full local paths where possible |

### 4.4 Out of scope
- Vulnerabilities in the operating system or in the webview runtime itself (WebView2, WKWebView, WebKitGTK). Report those upstream. We will, however, document minimum versions and take mitigating action where we can.
- Attacks that require an attacker to already have local code execution or administrator access.
- Denial of service that requires a user to deliberately open an enormous file already beyond the documented limits.
- Social-engineering the user into disabling OS security prompts.
- Findings in test fixtures or sample fonts that are never loaded by the shipped app.

---

## 5. Hardening requirements for the codebase

### 5.1 Tauri configuration
- **Capabilities:** grant only the dialog permission and the app's own custom commands. Do **not** grant broad filesystem, shell, HTTP or opener scopes to the webview.
- **No remote content:** the webview loads only bundled assets. Disable features that would load remote URLs.
- **Isolation pattern:** enable Tauri's isolation pattern so IPC messages pass through a sandboxed layer before reaching native code. *TODO: confirm it works with the final frontend setup.*
- **Global Tauri object:** don't expose the global `window.__TAURI__` unless needed.
- **Window and navigation:** block navigation away from the app origin, block opening new windows, and open no external links without an explicit user action.

### 5.2 Content Security Policy
Start strict and loosen only with a written reason. A starting point (verify directives against the current Tauri documentation, which controls the IPC origin and how it injects nonces):

```
default-src 'self';
script-src 'self' 'wasm-unsafe-eval';
style-src 'self';
img-src 'self' data: blob:;
font-src 'self' blob: data:;
connect-src ipc: http://ipc.localhost;
object-src 'none';
base-uri 'none';
form-action 'none';
frame-ancestors 'none'
```

Notes:
- `'wasm-unsafe-eval'` is needed to run the WASM parser. It does not allow JavaScript `eval`.
- `connect-src` allows only Tauri's own IPC. There is deliberately **no** `https:` entry, which backs the "no network" promise.
- Confirm that `FontFace` loading from an `ArrayBuffer` works under this policy on all three webviews. Adjust `font-src` only if a test proves it's needed.
- A CI test should fail the build if the CSP gains any remote origin.

### 5.3 Native commands (`src-tauri`)
- Validate every argument: type, length, range and path.
- Return raw bytes via the binary IPC response rather than JSON-encoding large buffers.
- Never construct shell commands. Don't use the shell plugin.
- Keep each command single-purpose, and don't add generic "read any file" or "write any file" helpers.
- Use `Result` and typed errors. Do not `unwrap()` or `expect()` on data derived from files or IPC. Treat panics in handlers as bugs.

### 5.4 Font parsing (`borno-core`)
- Safe Rust only in parsing code. Avoid `unsafe`, and if it's unavoidable, isolate it, document the invariants and require review.
- All offsets and lengths come from the file. Check them against the buffer length before use. Use checked arithmetic.
- Enforce the size and recursion limits from T2 and T3.
- Return typed errors and never panic on malformed input.
- Prefer maintained, widely used parsing crates. Review the license and maintenance status of any new font or compression crate before adding it.

### 5.5 Frontend
- Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write` with font-derived or user-derived data. Use `textContent` or framework text bindings.
- Handle paste as plain text.
- Use `FontFace` with bytes from the app, not `@font-face` rules assembled from strings.
- No `eval`, `new Function` or dynamic script injection.

### 5.6 Data and privacy
- Store only what the product needs: font bytes cache, parsed metadata, per-font settings and typed text. State this in the README.
- "Clear cache" in Settings removes the font cache, database rows and settings.
- Do not log file contents, typed text or full user paths.
- Never add telemetry, crash uploaders or remote logging without a documented design review and an explicit, off-by-default user opt-in.

---

## 6. Supply chain and CI

### 6.1 Dependencies
- Commit `Cargo.lock` and the JS lockfile. Builds use the lockfiles (`cargo build --locked`, `npm ci`).
- Run on every PR and on a weekly schedule: `cargo audit` (or `cargo deny` for advisories and licenses) and `npm audit`.
- Enable Dependabot (or Renovate) for Cargo, npm and GitHub Actions.
- Review new dependencies for maintenance status, license compatibility (the project is MIT or Apache-2.0) and transitive weight. Prefer fewer, well-known crates.
- No `postinstall` scripts from unvetted packages. *TODO: consider `ignore-scripts` in CI.*

### 6.2 CI and repository
- Pin third-party GitHub Actions to a full commit SHA.
- Use least-privilege `GITHUB_TOKEN` permissions per workflow.
- Do not expose signing keys or secrets to workflows triggered by pull requests from forks.
- Protect the main branch: required reviews, required status checks, no force-push. Require signed commits for release tags. *TODO: confirm policy.*
- Enable secret scanning and push protection.

### 6.3 Fuzzing and testing
- Fuzz the parser entry points (`sniff`, `to_sfnt`, `parse_font`) with `cargo-fuzz`, seeded with the Noto test fixtures plus deliberately corrupt variants. Run a short fuzz job in CI and a longer scheduled one.
- Unit-test the limits: oversize files, decompression bombs, out-of-range offsets, truncated tables, zero-length tables.
- Add regression tests for every fixed security bug, with a minimal reproducing input.
- Run the Rust tests under `miri` where practical for any `unsafe` code.

---

## 7. Release and distribution

- **Windows:** sign installers with an Authenticode certificate.
- **macOS:** sign with a Developer ID certificate and **notarize**. Enable the hardened runtime. If distributed through the Mac App Store, add only the sandbox entitlements the app needs (user-selected file read access).
- **Linux:** publish checksums and, where possible, signatures for AppImage/deb/rpm artifacts.
- Publish a `SHA256SUMS` file with every release and sign it. *TODO: choose the signing key and document its fingerprint here.*
- **Auto-update:** if the Tauri updater is used, updates must be signature-verified with a key whose **private half is never in the repository or CI logs**. Document key rotation. If the updater is not used, say so in the README. (Note: an auto-updater is a network feature and needs an explicit decision, since it conflicts with the "no network" promise unless it's opt-in.)
- Build release artifacts in CI from tagged commits. Never ship a build made on a developer machine.
- Record the dependency tree (an SBOM, for example via `cargo cyclonedx`) with each release. *TODO: optional but recommended.*

---

## 8. Platform notes

| Platform | Webview | Security-relevant notes |
|---|---|---|
| Windows | WebView2 (Chromium) | Depends on the installed WebView2 runtime. Document the minimum version and keep it current |
| macOS | WKWebView | Follows the OS version. Notarization and hardened runtime required for distribution outside the App Store |
| Linux | WebKitGTK | Version is controlled by the distro and can lag. Document a minimum WebKitGTK version and warn when the runtime is older than that |

Because the app depends on the OS webview, a webview vulnerability can affect Borno even when Borno's own code is correct. The strict CSP, minimal capabilities and "no remote content" rules are there to reduce that exposure.

---

## 9. Handling a confirmed vulnerability

1. Triage and reproduce privately. Assign a severity (CVSS or a simple critical/high/medium/low scale).
2. Develop the fix on a private branch or advisory fork. Add a regression test.
3. Request a CVE through the GitHub advisory process when appropriate.
4. Release the fix, publish the advisory with credit to the reporter, and mention the affected and fixed versions.
5. For parser issues, add the triggering input (minimized) to the fuzz corpus.
6. Review whether the same bug class exists elsewhere, and record the lesson in `CONTRIBUTING.md` if it's a pattern.

---

## 10. Security checklist for contributors

Before opening a PR that touches any of the areas below, confirm:

- [ ] No new `innerHTML`-style sinks with font-derived or user-derived data.
- [ ] No new Tauri capability, plugin or command argument without validation and a note in the PR.
- [ ] No new network access, remote asset or CSP loosening.
- [ ] Parser changes include bounds checks, limits and a test for malformed input.
- [ ] No `unwrap()` or `expect()` on file-derived or IPC-derived data.
- [ ] New dependencies are justified, audited and license-compatible.
- [ ] No secrets, keys or tokens in the diff.
- [ ] Logs and error messages don't include font bytes, typed text or full paths.
