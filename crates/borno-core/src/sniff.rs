use wasm_bindgen::prelude::*;

#[wasm_bindgen]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FontType {
    Unknown,
    TrueType,
    OpenType,
    Collection,
    Woff,
    Woff2,
}

#[wasm_bindgen]
pub fn sniff(bytes: &[u8]) -> FontType {
    match bytes.get(..4) {
        Some(b"\0\x01\0\0") => FontType::TrueType,
        Some(b"OTTO") => FontType::OpenType,
        Some(b"ttcf") => FontType::Collection,
        Some(b"wOFF") => FontType::Woff,
        Some(b"wOF2") => FontType::Woff2,
        _ => FontType::Unknown,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recognizes_all_five_signatures_and_rejects_short_or_unknown_input() {
        for (bytes, kind) in [
            (b"\0\x01\0\0", FontType::TrueType),
            (b"OTTO", FontType::OpenType),
            (b"ttcf", FontType::Collection),
            (b"wOFF", FontType::Woff),
            (b"wOF2", FontType::Woff2),
        ] {
            assert_eq!(sniff(bytes), kind);
            for length in 0..4 {
                assert_eq!(sniff(&bytes[..length]), FontType::Unknown);
            }
        }
        assert_eq!(sniff(b"not a font"), FontType::Unknown);
    }

    #[test]
    fn recognizes_real_fixtures() {
        assert_eq!(
            sniff(include_bytes!("../../../tests/fixtures/files/NotoSans.ttf")),
            FontType::TrueType
        );
        assert_eq!(
            sniff(include_bytes!(
                "../../../tests/fixtures/files/SourceSerif4-Regular.otf"
            )),
            FontType::OpenType
        );
        assert_eq!(
            sniff(include_bytes!(
                "../../../tests/fixtures/files/noto-sans-latin-400-normal.woff"
            )),
            FontType::Woff
        );
        assert_eq!(
            sniff(include_bytes!(
                "../../../tests/fixtures/files/noto-sans-latin-400-normal.woff2"
            )),
            FontType::Woff2
        );
    }
}
