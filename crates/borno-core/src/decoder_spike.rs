pub fn decode(bytes: &[u8]) -> Result<Vec<u8>, String> {
    match bytes.get(..4) {
        Some(b"wOFF") => wuff::decompress_woff1(bytes).map_err(|e| format!("{e:?}")),
        Some(b"wOF2") => wuff::decompress_woff2(bytes).map_err(|e| format!("{e:?}")),
        _ => Err("Expected WOFF or WOFF2 bytes".into()),
    }
}

pub fn table_count(sfnt: &[u8]) -> Result<u16, String> {
    if !matches!(sfnt.get(..4), Some(b"\0\x01\0\0") | Some(b"OTTO")) || sfnt.len() < 12 {
        return Err("Decoder did not produce a valid SFNT header".into());
    }
    let count = u16::from_be_bytes([sfnt[4], sfnt[5]]);
    if count == 0 || count > 128 || sfnt.len() < 12 + usize::from(count) * 16 {
        return Err("Decoder produced an invalid SFNT table directory".into());
    }
    Ok(count)
}

#[cfg(test)]
mod tests {
    use super::*;

    const WOFF: &[u8] =
        include_bytes!("../../../tests/fixtures/files/noto-sans-latin-400-normal.woff");
    const WOFF2: &[u8] =
        include_bytes!("../../../tests/fixtures/files/noto-sans-latin-400-normal.woff2");

    #[test]
    fn real_woff_and_woff2_decode_to_sane_sfnt() {
        for bytes in [WOFF, WOFF2] {
            let sfnt = decode(bytes).unwrap();
            let count = table_count(&sfnt).unwrap();
            assert!(count >= 10);
            for entry in sfnt[12..12 + usize::from(count) * 16].chunks_exact(16) {
                let offset = u32::from_be_bytes(entry[8..12].try_into().unwrap()) as usize;
                let length = u32::from_be_bytes(entry[12..16].try_into().unwrap()) as usize;
                assert!(offset + length <= sfnt.len());
            }
        }
    }

    #[test]
    fn truncated_and_unknown_data_are_rejected() {
        for bytes in [WOFF, WOFF2] {
            for length in [0, 1, 4, 12, 30] {
                assert!(decode(&bytes[..length]).is_err());
            }
        }
        assert!(decode(b"garbage").is_err());
        assert!(table_count(b"OTTO").is_err());
    }
}
