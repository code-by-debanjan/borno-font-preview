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

`files/NotoSans.ttf` is the unmodified variable font from
https://github.com/google/fonts/tree/main/ofl/notosans (OFL, see LICENSE).
`files/SourceSerif4-Regular.otf` is from the release branch of
https://github.com/adobe-fonts/source-serif/tree/release/OTF (OFL, see
[Source Serif license](source-serif/LICENSE.md)). These are native picker and
FontFace fixtures, not shipped application assets.

`files/noto-sans-sc-proof.ttf` and `files/noto-sans-devanagari-proof.ttf` are
Google Fonts API subsets for the proof strings `你好世界` and `नमस्ते`.
These deliberately tiny fixtures cover only those proofs, not the full bundled
language samples or entire scripts. Retrieved from the public CSS endpoints
`https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400&text=你好世界`
and
`https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400&text=नमस्ते`.
The returned font versions were v41 and v30 respectively. Their complete OFL
licenses are in [Noto Sans SC](noto-sans-sc/OFL.txt) and
[Noto Sans Devanagari](noto-sans-devanagari/OFL.txt).
