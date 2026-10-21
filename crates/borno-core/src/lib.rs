use wasm_bindgen::prelude::*;

pub mod container;
pub mod metadata;

#[wasm_bindgen]
pub fn parse_font(bytes: &[u8]) -> Result<String, String> {
    serde_json::to_string(&metadata::parse(bytes)?).map_err(|error| error.to_string())
}
pub mod decoder_spike;
pub mod sniff;

#[wasm_bindgen]
pub fn to_sfnt(bytes: &[u8]) -> Result<Vec<u8>, String> {
    container::to_sfnt(bytes).map_err(|error| error.to_string())
}

#[wasm_bindgen]
pub fn add(a: u32, b: u32) -> u32 {
    a.saturating_add(b)
}

#[wasm_bindgen]
pub fn decoder_table_count(bytes: &[u8]) -> Result<u16, String> {
    let sfnt = decoder_spike::decode(bytes)?;
    decoder_spike::table_count(&sfnt)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn adds_without_overflow() {
        assert_eq!(add(2, 3), 5);
        assert_eq!(add(u32::MAX, 1), u32::MAX);
    }
}
