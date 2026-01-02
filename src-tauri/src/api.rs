#[link(name = "fullstack-api", kind = "static")]
extern "C" {
    // this is rustified prototype of the function from our C library
    fn testcall(v: f32);
}

#[tauri::command]
pub fn rust_test_call(v: f32) {
    unsafe {
        testcall(v);
    }
}
