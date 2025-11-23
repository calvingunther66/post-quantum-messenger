#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use tauri::Manager;

// Commands
#[tauri::command]
fn generate_keys() -> String {
    // In a real app, this would call quantum-guard
    "Keys Generated".to_string()
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![generate_keys])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
