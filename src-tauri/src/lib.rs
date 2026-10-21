#[tauri::command]
fn toolchain_status() -> &'static str {
    "Tauri native command ready"
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(commands::SelectedFonts::default())
        .invoke_handler(tauri::generate_handler![
            cache::cache_get,
            cache::cache_put,
            toolchain_status,
            commands::pick_font_files,
            commands::read_font_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
mod cache;
mod commands;
