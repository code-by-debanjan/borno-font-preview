# Test font sources

`files/noto-sans-latin-400-normal.woff` and `.woff2` are unmodified files from
`@fontsource/noto-sans` 5.3.0, retrieved from the npm registry. Noto Sans is
Copyright 2022 The Noto Project Authors (https://github.com/notofonts/latin-greek-cyrillic).
The complete SIL Open Font License is in [LICENSE](LICENSE).

These fixtures are test-only. They are not imported by or shipped with the app.

The stroke spike also uses Noto Sans bold and variable, Noto Serif, Noto Sans
Bengali, and Noto Naskh Arabic from the corresponding Fontsource 5.3.0 packages.
Noto Sans uses the license above. Other families' OFL licenses are in their
named subfolders. Spike assets enter a native build **only** when explicitly
building with `BORNO_SPIKES=1`; normal builds omit the spike entry and its fonts.
