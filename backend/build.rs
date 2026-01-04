use cmake::Config;
use std::env;
use std::path::PathBuf;

fn main() {
    build_cpp();
    tauri_build::build()
}

fn build_cpp() {
    let api_dir = std::path::Path::new("..").join("api");
    let mut config = Config::new(&api_dir);

    // Check if building for Android
    let target = env::var("TARGET").unwrap_or_default();
    if target.contains("android") {
        configure_android_build(&mut config);
    }

    let dst = config.build();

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

fn configure_android_build(config: &mut Config) {
    // Get NDK root directory
    let ndk_root = env::var("NDK_HOME").expect("NDK_HOME environment variable not set");

    // Determine ABI and API level from target triple
    let target = env::var("TARGET").unwrap();
    let (android_abi, api_level) = match target.as_str() {
        s if s.contains("aarch64") => ("arm64-v8a", "24"),
        s if s.contains("armv7") => ("armeabi-v7a", "21"),
        s if s.contains("x86_64") => ("x86_64", "24"),
        s if s.contains("i686") => ("x86", "21"),
        s if s.contains("x86") => ("x86", "21"),
        _ => panic!("Unsupported Android ABI for target: {}", target),
    };

    let toolchain_path = PathBuf::from(&ndk_root)
        .join("build")
        .join("cmake")
        .join("android.toolchain.cmake");

    config
        .generator("Ninja")
        .define("CMAKE_TOOLCHAIN_FILE", toolchain_path.to_str().unwrap())
        .define("CMAKE_ANDROID_ABI", android_abi)
        .define("CMAKE_ANDROID_PLATFORM", format!("android-{}", api_level))
        .define("CMAKE_SYSTEM_NAME", "Android")
        .define("CMAKE_SYSTEM_VERSION", api_level)
        .define("ANDROID_ABI", android_abi)
        .define("ANDROID_PLATFORM", format!("android-{}", api_level));
}
