#[tauri::command]
fn toolchain_status() -> &'static str {
    "Tauri native command ready"
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    use tauri::Manager;
    tauri::Builder::default()
        .setup(|app| {
            let root = app.path().app_data_dir()?;
            std::fs::create_dir_all(&root)?;
            let connection = rusqlite::Connection::open(root.join("borno.db"))?;
            db::initialize(&connection)?;
            app.manage(db::Database(std::sync::Mutex::new(connection)));
            Ok(())
        })
        .plugin(tauri_plugin_dialog::init())
        .manage(commands::SelectedFonts::default())
        .invoke_handler(tauri::generate_handler![
            cache::cache_get,
            cache::clear_cache,
            db::delete_font_record,
            cache::cache_put,
            db::save_font_record,
            db::list_font_records,
            db::read_stored_font,
            db::save_settings,
            db::save_preferences,
            db::load_preferences,
            db::load_settings,
            toolchain_status,
            commands::pick_font_files,
            commands::read_font_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
mod cache;
mod commands;
mod db;
