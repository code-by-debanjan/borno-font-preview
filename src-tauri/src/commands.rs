use std::{
    collections::HashSet,
    fs::File,
    io::Read,
    path::{Path, PathBuf},
    sync::Mutex,
};
use tauri::{AppHandle, State, ipc::Response};
use tauri_plugin_dialog::DialogExt;

const MAX_FONT_BYTES: u64 = 64 * 1024 * 1024;

#[derive(Default)]
pub struct SelectedFonts(Mutex<HashSet<PathBuf>>);

impl SelectedFonts {
    fn allow(&self, path: &Path) -> Result<String, String> {
        let canonical = path
            .canonicalize()
            .map_err(|e| format!("Cannot access selected file: {e}"))?;
        let name = canonical
            .to_str()
            .ok_or("Selected path is not valid Unicode")?
            .to_owned();
        self.0
            .lock()
            .map_err(|_| "File selection state is unavailable")?
            .insert(canonical);
        Ok(name)
    }

    fn read(&self, path: &Path) -> Result<Vec<u8>, String> {
        let allowed = self
            .0
            .lock()
            .map_err(|_| "File selection state is unavailable")?;
        if !allowed.contains(path) {
            return Err("Access denied: choose the font through the native dialog first".into());
        }
        let canonical = path
            .canonicalize()
            .map_err(|e| format!("Cannot access selected file: {e}"))?;
        if canonical != path {
            return Err("The selected file path changed. Choose the file again".into());
        }
        drop(allowed);
        let file = File::open(&canonical).map_err(|e| format!("Cannot open selected font: {e}"))?;
        if !file
            .metadata()
            .map_err(|e| format!("Cannot inspect selected font: {e}"))?
            .is_file()
        {
            return Err("Choose a font file, not a directory".into());
        }
        let mut bytes = Vec::new();
        file.take(MAX_FONT_BYTES + 1)
            .read_to_end(&mut bytes)
            .map_err(|e| format!("Cannot read selected font: {e}"))?;
        if bytes.len() as u64 > MAX_FONT_BYTES {
            return Err("That file exceeds the 64 MiB font limit".into());
        }
        Ok(bytes)
    }
}

#[tauri::command]
pub async fn pick_font_files(
    app: AppHandle,
    selected: State<'_, SelectedFonts>,
) -> Result<Vec<String>, String> {
    let file = tauri::async_runtime::spawn_blocking(move || {
        app.dialog()
            .file()
            .set_title("Load a font")
            .add_filter("Font files", &["ttf", "otf", "woff", "woff2", "ttc"])
            .blocking_pick_files()
    })
    .await
    .map_err(|e| format!("File dialog failed: {e}"))?;
    file.map(|files| {
        files
            .into_iter()
            .map(|file| {
                let path = file
                    .into_path()
                    .map_err(|e| format!("Cannot use selected path: {e}"))?;
                selected.allow(&path)
            })
            .collect()
    })
    .unwrap_or_else(|| Ok(Vec::new()))
}

#[tauri::command]
pub async fn read_font_file(
    path: String,
    selected: State<'_, SelectedFonts>,
) -> Result<Response, String> {
    selected.read(Path::new(&path)).map(Response::new)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn arbitrary_paths_are_rejected_before_reading() {
        let selected = SelectedFonts::default();
        assert!(
            selected
                .read(Path::new("Cargo.toml"))
                .unwrap_err()
                .contains("Access denied")
        );
    }

    #[test]
    fn only_dialog_authorized_files_are_read() {
        let selected = SelectedFonts::default();
        let path = std::env::temp_dir().join(format!("borno-read-test-{}.ttf", std::process::id()));
        std::fs::write(&path, b"\0\x01\0\0font").unwrap();
        let authorized = selected.allow(&path).unwrap();
        assert_eq!(
            selected.read(Path::new(&authorized)).unwrap(),
            b"\0\x01\0\0font"
        );
        std::fs::remove_file(&path).unwrap();
        assert!(selected.read(Path::new(&authorized)).is_err());
    }
}
