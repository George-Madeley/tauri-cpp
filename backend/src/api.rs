include!(concat!(env!("OUT_DIR"), "/bindings.rs"));

#[tauri::command]
pub fn rust_test_call(v: f32) -> f32 {
    unsafe { return multiply_float(v) }
}
