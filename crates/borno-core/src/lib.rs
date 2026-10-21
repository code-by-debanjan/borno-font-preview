use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn add(a: u32, b: u32) -> u32 {
    a.saturating_add(b)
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
