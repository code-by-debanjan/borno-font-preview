use rusqlite::{Connection, OptionalExtension, params};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State, ipc::Response};

#[tauri::command]
pub fn delete_font_record(
    app: AppHandle,
    db: State<'_, Database>,
    id: String,
) -> Result<(), String> {
    let root = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let path = crate::cache::font_path(&root, &id)?;
    let mut connection = db.0.lock().map_err(|_| "Database unavailable")?;
    let transaction = connection.transaction().map_err(|e| e.to_string())?;
    transaction
        .execute("DELETE FROM fonts WHERE id=?1", [&id])
        .map_err(|e| e.to_string())?;
    match std::fs::remove_file(path) {
        Ok(()) => (),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => (),
        Err(error) => return Err(format!("Cannot delete cached font: {error}")),
    }
    transaction
        .commit()
        .map_err(|e| format!("Cannot delete font record: {e}"))
}

pub struct Database(pub Mutex<Connection>);

#[tauri::command]
pub fn save_preferences(db: State<'_, Database>, value: String) -> Result<(), String> {
    if value.len() > 4096 {
        return Err("Preferences exceed size limit".into());
    }
    serde_json::from_str::<serde_json::Value>(&value).map_err(|e| e.to_string())?;
    db.0.lock().map_err(|_| "Database unavailable")?
        .execute("INSERT INTO preferences VALUES ('app',?1) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [value])
        .map(|_| ()).map_err(|e| format!("Cannot save preferences: {e}"))
}

#[tauri::command]
pub fn load_preferences(db: State<'_, Database>) -> Result<Option<String>, String> {
    db.0.lock()
        .map_err(|_| "Database unavailable")?
        .query_row("SELECT value FROM preferences WHERE key='app'", [], |r| {
            r.get(0)
        })
        .optional()
        .map_err(|e| format!("Cannot restore preferences: {e}"))
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FontRecord {
    pub id: String,
    pub family_key: String,
    pub display_name: String,
    pub file_name: String,
    pub original_type: String,
    pub metadata: serde_json::Value,
}

pub fn initialize(connection: &Connection) -> rusqlite::Result<()> {
    connection.execute_batch(
        "PRAGMA foreign_keys=ON;
         CREATE TABLE IF NOT EXISTS fonts(id TEXT PRIMARY KEY, record_json TEXT NOT NULL, bytes BLOB NOT NULL);
         CREATE TABLE IF NOT EXISTS settings(font_id TEXT PRIMARY KEY REFERENCES fonts(id) ON DELETE CASCADE,
           settings_json TEXT NOT NULL);
         CREATE TABLE IF NOT EXISTS preferences(key TEXT PRIMARY KEY, value TEXT NOT NULL);"
    )
}

#[tauri::command]
pub fn save_font_record(
    db: State<'_, Database>,
    record: FontRecord,
    bytes: Vec<u8>,
) -> Result<(), String> {
    crate::cache::validate_hash(&record.id)?;
    if bytes.len() > 64 * 1024 * 1024 || format!("{:x}", Sha256::digest(&bytes)) != record.id {
        return Err("Font record does not match its content hash".into());
    }
    let json = serde_json::to_string(&record).map_err(|e| e.to_string())?;
    db.0.lock()
        .map_err(|_| "Database unavailable")?
        .execute(
            "INSERT INTO fonts(id,record_json,bytes) VALUES (?1,?2,?3)
            ON CONFLICT(id) DO UPDATE SET record_json=excluded.record_json",
            params![record.id, json, bytes],
        )
        .map(|_| ())
        .map_err(|e| format!("Cannot save font: {e}"))
}

#[tauri::command]
pub fn list_font_records(db: State<'_, Database>) -> Result<Vec<FontRecord>, String> {
    let db = db.0.lock().map_err(|_| "Database unavailable")?;
    let mut query = db
        .prepare("SELECT record_json FROM fonts ORDER BY rowid")
        .map_err(|e| e.to_string())?;
    let rows = query
        .query_map([], |row| row.get::<_, String>(0))
        .map_err(|e| e.to_string())?;
    rows.map(|row| {
        serde_json::from_str(&row.map_err(|e| e.to_string())?).map_err(|e| e.to_string())
    })
    .collect()
}

#[tauri::command]
pub fn read_stored_font(db: State<'_, Database>, id: String) -> Result<Response, String> {
    crate::cache::validate_hash(&id)?;
    db.0.lock()
        .map_err(|_| "Database unavailable")?
        .query_row("SELECT bytes FROM fonts WHERE id=?1", [id], |row| {
            row.get::<_, Vec<u8>>(0)
        })
        .map(Response::new)
        .map_err(|e| format!("Cannot restore font bytes: {e}"))
}

#[tauri::command]
pub fn save_settings(
    db: State<'_, Database>,
    id: String,
    settings: serde_json::Value,
) -> Result<(), String> {
    crate::cache::validate_hash(&id)?;
    let json = serde_json::to_string(&settings).map_err(|e| e.to_string())?;
    if json.len() > 4 * 1024 * 1024 {
        return Err("Font settings/text exceed the 4 MiB limit".into());
    }
    db.0.lock().map_err(|_| "Database unavailable")?
        .execute("INSERT INTO settings VALUES (?1,?2) ON CONFLICT(font_id) DO UPDATE SET settings_json=excluded.settings_json",
          params![id, json]).map(|_| ()).map_err(|e| format!("Cannot save font settings: {e}"))
}

#[tauri::command]
pub fn load_settings(
    db: State<'_, Database>,
    id: String,
) -> Result<Option<serde_json::Value>, String> {
    let json =
        db.0.lock()
            .map_err(|_| "Database unavailable")?
            .query_row(
                "SELECT settings_json FROM settings WHERE font_id=?1",
                [id],
                |row| row.get::<_, String>(0),
            )
            .optional()
            .map_err(|e| e.to_string())?;
    json.map(|json| serde_json::from_str(&json).map_err(|e| e.to_string()))
        .transpose()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn database_preserves_records_and_settings_across_connections() {
        let path = std::env::temp_dir().join(format!("borno-db-test-{}.db", std::process::id()));
        {
            let conn = Connection::open(&path).unwrap();
            initialize(&conn).unwrap();
            conn.execute(
                "INSERT INTO fonts VALUES ('a','{}',?1)",
                [b"font".as_slice()],
            )
            .unwrap();
            conn.execute(
                "INSERT INTO settings VALUES ('a',?1)",
                [r#"{"text":"Proof","settings":{"fontSize":72}}"#],
            )
            .unwrap();
        }
        {
            let conn = Connection::open(&path).unwrap();
            initialize(&conn).unwrap();
            let text: String = conn
                .query_row(
                    "SELECT settings_json FROM settings WHERE font_id='a'",
                    [],
                    |r| r.get(0),
                )
                .unwrap();
            assert!(text.contains("Proof"));
            conn.execute("DELETE FROM fonts WHERE id='a'", []).unwrap();
            let count: i64 = conn
                .query_row("SELECT COUNT(*) FROM settings", [], |r| r.get(0))
                .unwrap();
            assert_eq!(count, 0);
            assert!(
                conn.execute("INSERT INTO settings VALUES ('missing','{}')", [])
                    .is_err()
            );
        }
        std::fs::remove_file(path).unwrap();
    }
}
