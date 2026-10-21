use serde::Serialize;
use std::collections::BTreeSet;
use ttf_parser::{Face, PlatformId, Tag, name::Name};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Axis {
    pub tag: String,
    pub min: f32,
    pub default: f32,
    pub max: f32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Metrics {
    pub ascender: i16,
    pub descender: i32,
    pub cap_height: i16,
    pub x_height: i16,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Metadata {
    pub family_name: String,
    pub subfamily: String,
    pub version: Option<String>,
    pub designer: Option<String>,
    pub manufacturer: Option<String>,
    pub units_per_em: u16,
    pub glyph_count: u16,
    pub is_variable: bool,
    pub axes: Vec<Axis>,
    pub supported_codepoints: BTreeSet<u32>,
    pub embedding_permission_flags: u16,
    pub metrics: Metrics,
    pub feature_tags: BTreeSet<String>,
    pub italic_angle: f32,
}

fn decode_name(name: Name<'_>) -> Option<String> {
    if name.is_unicode() {
        return name.to_string();
    }
    if name.platform_id == PlatformId::Macintosh && name.encoding_id == 0 {
        return Some(
            encoding_rs::MACINTOSH
                .decode_without_bom_handling(name.name)
                .0
                .into_owned(),
        );
    }
    None
}

fn name(face: &Face<'_>, ids: &[u16]) -> Option<String> {
    for id in ids {
        let mut entries: Vec<_> = face
            .names()
            .into_iter()
            .filter(|name| name.name_id == *id)
            .collect();
        entries.sort_by_key(|name| (name.language_id != 0x409, !name.is_unicode()));
        for entry in entries {
            if let Some(value) = decode_name(entry).filter(|value| !value.is_empty()) {
                return Some(value);
            }
        }
    }
    None
}

pub fn parse(bytes: &[u8]) -> Result<Metadata, String> {
    crate::container::validate_sfnt(bytes).map_err(|e| e.to_string())?;
    let face = Face::parse(bytes, 0).map_err(|e| format!("Cannot parse font tables: {e:?}"))?;
    let mut codepoints = BTreeSet::new();
    if let Some(cmap) = face.tables().cmap {
        for subtable in cmap.subtables {
            if subtable.is_unicode() {
                subtable.codepoints(|cp| {
                    if subtable.glyph_index(cp).is_some_and(|id| id.0 != 0) {
                        codepoints.insert(cp);
                    }
                });
            }
        }
    }
    let axes = face
        .variation_axes()
        .into_iter()
        .map(|axis| Axis {
            tag: axis.tag.to_string(),
            min: axis.min_value,
            default: axis.def_value,
            max: axis.max_value,
        })
        .collect();
    let mut feature_tags = BTreeSet::new();
    for layout in [face.tables().gsub, face.tables().gpos]
        .into_iter()
        .flatten()
    {
        for feature in layout.features {
            feature_tags.insert(feature.tag.to_string());
        }
    }
    let flags = face
        .raw_face()
        .table(Tag::from_bytes(b"OS/2"))
        .and_then(|table| table.get(8..10))
        .map(|bytes| u16::from_be_bytes([bytes[0], bytes[1]]))
        .unwrap_or(0);
    Ok(Metadata {
        family_name: name(&face, &[16, 1]).unwrap_or_default(),
        subfamily: name(&face, &[17, 2]).unwrap_or_default(),
        version: name(&face, &[5]),
        designer: name(&face, &[9]),
        manufacturer: name(&face, &[8]),
        units_per_em: face.units_per_em(),
        glyph_count: face.number_of_glyphs(),
        is_variable: face.is_variable(),
        axes,
        supported_codepoints: codepoints,
        embedding_permission_flags: flags,
        metrics: Metrics {
            ascender: face.ascender(),
            descender: i32::from(face.descender()).abs(),
            cap_height: face.capital_height().unwrap_or(0),
            x_height: face.x_height().unwrap_or(0),
        },
        feature_tags,
        italic_angle: face.italic_angle(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn unicode_and_mac_roman_names() {
        let utf16: Vec<u8> = "Béngali"
            .encode_utf16()
            .flat_map(u16::to_be_bytes)
            .collect();
        assert_eq!(
            decode_name(Name {
                platform_id: PlatformId::Windows,
                encoding_id: 1,
                language_id: 0x409,
                name_id: 1,
                name: &utf16
            })
            .unwrap(),
            "Béngali"
        );
        assert_eq!(
            decode_name(Name {
                platform_id: PlatformId::Macintosh,
                encoding_id: 0,
                language_id: 0,
                name_id: 1,
                name: b"Caf\x8e"
            })
            .unwrap(),
            "Café"
        );
    }
    #[test]
    fn variable_static_and_script_metadata() {
        let variable = parse(include_bytes!("../../../tests/fixtures/files/NotoSans.ttf")).unwrap();
        assert!(variable.is_variable);
        assert!(variable.axes.iter().any(|a| a.tag == "wght"));
        assert!(variable.supported_codepoints.contains(&65));
        assert!(variable.metrics.cap_height > 0);
        let serif = parse(include_bytes!(
            "../../../tests/fixtures/files/SourceSerif4-Regular.otf"
        ))
        .unwrap();
        assert!(!serif.is_variable);
        assert!(serif.designer.is_some());
        assert!(!serif.feature_tags.is_empty());
        for (bytes, cp) in [
            (
                include_bytes!(
                    "../../../tests/fixtures/files/noto-sans-bengali-bengali-400-normal.woff2"
                )
                .as_slice(),
                0x0986,
            ),
            (
                include_bytes!(
                    "../../../tests/fixtures/files/noto-naskh-arabic-arabic-400-normal.woff2"
                )
                .as_slice(),
                0x0627,
            ),
        ] {
            let sfnt = crate::container::to_sfnt(bytes).unwrap();
            assert!(parse(&sfnt).unwrap().supported_codepoints.contains(&cp));
        }
        assert!(parse(b"OTTO").is_err());
    }
}
