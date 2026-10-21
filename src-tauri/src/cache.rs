use std::{
    fs,
    path::{Path, PathBuf},
};
use tauri::{AppHandle, Manager, ipc::Response};

pub fn validate_hash(hash: &str) -> Result<(), String> {
    if hash.len() != 64
        || !hash
            .bytes()
            .all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase())
    {
        return Err("Invalid font content hash".into());
    }

    Ok(())
}

#[tauri::command]
pub fn clear_cache(app: AppHandle) -> Result<(), String> {
    let root = app
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?
        .join("fonts");
    let entries = match fs::read_dir(root) {
        Ok(entries) => entries,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(error) => return Err(format!("Cannot inspect font cache: {error}")),
    };
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if path
            .extension()
            .is_some_and(|extension| extension == "sfnt")
        {
            let hash = path
                .file_stem()
                .and_then(|s| s.to_str())
                .ok_or("Invalid cache filename")?;
            validate_hash(hash)?;
            fs::remove_file(path).map_err(|e| format!("Cannot clear font cache: {e}"))?;
        }
    }
    Ok(())
}

pub fn font_path(root: &Path, hash: &str) -> Result<PathBuf, String> {
    validate_hash(hash)?;
    Ok(root.join("fonts").join(format!("{hash}.sfnt")))
}

#[tauri::command]
pub fn cache_get(app: AppHandle, hash: String) -> Result<Response, String> {
    let path = font_path(
        &app.path().app_data_dir().map_err(|e| e.to_string())?,
        &hash,
    )?;
    match fs::read(path) {
        Ok(bytes) => {
            eprintln!("Font SFNT cache hit");
            Ok(Response::new(bytes))
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(Response::new(Vec::new())),
        Err(error) => Err(format!("Cannot read font cache: {error}")),
    }
}

#[tauri::command]
pub fn cache_put(app: AppHandle, hash: String, bytes: Vec<u8>) -> Result<(), String> {
    borno_core::container::validate_sfnt(&bytes).map_err(|e| e.to_string())?;
    let path = font_path(
        &app.path().app_data_dir().map_err(|e| e.to_string())?,
        &hash,
    )?;
    fs::create_dir_all(path.parent().ok_or("Invalid cache directory")?)
        .map_err(|e| e.to_string())?;
    let temporary = path.with_extension("tmp");
    fs::write(&temporary, bytes).map_err(|e| format!("Cannot write font cache: {e}"))?;
    fs::rename(temporary, path).map_err(|e| format!("Cannot finalize font cache: {e}"))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn cache_keys_cannot_escape_directory() {
        for hash in ["../a", "", "C:\\x", &"A".repeat(64)] {
            assert!(validate_hash(hash).is_err());
        }
        assert!(validate_hash(&"a".repeat(64)).is_ok());
    }
}
