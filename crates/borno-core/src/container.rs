use crate::sniff::{FontType, sniff};

const LIMIT: usize = 64 * 1024 * 1024;

#[derive(Debug, PartialEq)]
pub enum FontError {
    Unsupported,
    InvalidContainer(String),
    TooLarge,
}

impl std::fmt::Display for FontError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Unsupported => write!(f, "Unsupported font container"),
            Self::InvalidContainer(message) => write!(f, "Damaged font: {message}"),
            Self::TooLarge => write!(f, "Font exceeds the 64 MiB decoded size limit"),
        }
    }
}

pub fn validate_sfnt(bytes: &[u8]) -> Result<(), FontError> {
    if bytes.len() > LIMIT {
        return Err(FontError::TooLarge);
    }
    if !matches!(sniff(bytes), FontType::TrueType | FontType::OpenType) || bytes.len() < 12 {
        return Err(FontError::InvalidContainer("invalid SFNT header".into()));
    }
    let count = u16::from_be_bytes([bytes[4], bytes[5]]) as usize;
    if count == 0 || count > 4095 || bytes.len() < 12 + count * 16 {
        return Err(FontError::InvalidContainer(
            "invalid table directory".into(),
        ));
    }
    for entry in bytes[12..12 + count * 16].chunks_exact(16) {
        let offset = u32::from_be_bytes(entry[8..12].try_into().unwrap()) as usize;
        let length = u32::from_be_bytes(entry[12..16].try_into().unwrap()) as usize;
        if offset
            .checked_add(length)
            .is_none_or(|end| end > bytes.len())
        {
            return Err(FontError::InvalidContainer("table outside file".into()));
        }
    }
    Ok(())
}

pub fn to_sfnt(bytes: &[u8]) -> Result<Vec<u8>, FontError> {
    if bytes.len() > LIMIT {
        return Err(FontError::TooLarge);
    }
    let kind = sniff(bytes);
    let decoded = match kind {
        FontType::TrueType | FontType::OpenType => bytes.to_vec(),
        FontType::Woff | FontType::Woff2 => {
            let header_size = if kind == FontType::Woff { 44 } else { 48 };
            if bytes.len() < header_size {
                return Err(FontError::InvalidContainer("truncated WOFF header".into()));
            }
            let declared = u32::from_be_bytes(bytes[8..12].try_into().unwrap()) as usize;
            let sfnt_size = u32::from_be_bytes(bytes[16..20].try_into().unwrap()) as usize;
            if sfnt_size > LIMIT {
                return Err(FontError::TooLarge);
            }
            if declared != bytes.len() || sfnt_size < 12 {
                return Err(FontError::InvalidContainer(
                    "incorrect container size".into(),
                ));
            }
            let result = if kind == FontType::Woff {
                wuff::decompress_woff1(bytes)
            } else {
                wuff::decompress_woff2(bytes)
            };
            result.map_err(|error| FontError::InvalidContainer(format!("{error:?}")))?
        }
        _ => return Err(FontError::Unsupported),
    };
    validate_sfnt(&decoded)?;
    Ok(decoded)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn valid_and_corrupt_containers() {
        for bytes in [
            include_bytes!("../../../tests/fixtures/files/noto-sans-latin-400-normal.woff")
                .as_slice(),
            include_bytes!("../../../tests/fixtures/files/noto-sans-latin-400-normal.woff2")
                .as_slice(),
        ] {
            validate_sfnt(&to_sfnt(bytes).unwrap()).unwrap();
            for length in [0, 4, 20, bytes.len() - 1] {
                assert!(to_sfnt(&bytes[..length]).is_err());
            }
            let mut oversized = bytes.to_vec();
            oversized[16..20].copy_from_slice(&u32::MAX.to_be_bytes());
            assert_eq!(to_sfnt(&oversized), Err(FontError::TooLarge));
        }
    }
}
