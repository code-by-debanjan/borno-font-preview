#[tauri::command]
fn toolchain_status() -> &'static str {
    "Tauri native command ready"
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![toolchain_status])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
