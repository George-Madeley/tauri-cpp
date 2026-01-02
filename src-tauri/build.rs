use cmake::Config;
use std::env;
use std::path::PathBuf;

fn main() {
    build_cpp();
    tauri_build::build()
}

fn build_cpp() {
    let api_dir = std::path::Path::new("..").join("api");
    let dst = Config::new(&api_dir).build();

    println!("cargo:rustc-link-search=native={}", dst.display());
    println!("cargo:rustc-link-lib=static=fullstack-api");

    let bindings = bindgen::Builder::default()
        .header(api_dir.join("src").join("lib.hpp").to_str().unwrap())
        .parse_callbacks(Box::new(bindgen::CargoCallbacks::new()))
        .generate()
        .expect("Unable to generate bindings");

    let out_path = PathBuf::from(env::var("OUT_DIR").unwrap());
    bindings
        .write_to_file(out_path.join("bindings.rs"))
        .expect("Couldn't write bindings!");
}
