use std::env;
use tauri::{webview::WebviewWindowBuilder, WebviewUrl};
use tauri_plugin_cli::CliExt;
use tauri_plugin_log;
use tauri_plugin_shell::process::CommandEvent;
use tauri_plugin_shell::ShellExt;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_cli::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(tauri_plugin_log::log::LevelFilter::Info)
                .build(),
        )
        .setup(move |app| {
            let run_server = app
                .cli()
                .matches()
                .expect("Failed to get CLI args")
                .args
                .get("server")
                .expect("Failed to get `--server` CLi flag")
                .value
                .as_bool()
                .expect("Failed to parse `--server` CLI flag as bool");
            if run_server {
                log::info!("Booting up the fullstack-web application...");
                let (mut rx, mut _child) = app
                    .shell()
                    .sidecar("fullstack-web")
                    .expect("Failed tpo setup `fullstack-web sidecar`")
                    .arg("--port=3000")
                    .spawn()
                    .expect("Failed to spawn fullstack-web");
                tauri::async_runtime::spawn(async move {
                    log::info!("Starting the web server logs...");
                    while let Some(event) = rx.recv().await {
                        if let CommandEvent::Stdout(line_bytes) = event {
                            let line = String::from_utf8_lossy(&line_bytes).trim_end().to_string();
                            if line.trim().is_empty() {
                                continue;
                            }
                            log::info!("fullstack-web: {}", line);
                        }
                    }
                    log::info!("fullstack-web stopped.");
                });
            } else {
                log::info!("Booting up the application window...");
                WebviewWindowBuilder::new(
                    app,
                    "main".to_string(),
                    WebviewUrl::App("index.html".into()),
                )
                .title("Localhost Example")
                .build()?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

// use std::env;
// use tauri::App;
// use tauri::{webview::WebviewWindowBuilder, WebviewUrl};
// use tauri_plugin_cli::CliExt;
// use tauri_plugin_log::log::LevelFilter;
// use tauri_plugin_shell::process::CommandEvent;
// use tauri_plugin_shell::ShellExt;

// struct CliArgs {
//     pub verbosity: LevelFilter,
//     pub server: bool,
//     pub addr: String,
//     pub port: Option<u64>,
// }

// fn parse_cli_args(app: &mut App) -> CliArgs {
//     let matches = app.cli().matches().expect("cli parse failed");
//     if matches.args.contains_key("help") {
//         println!("Help not implemented yet");
//         std::process::exit(0);
//     }

//     let cli_args: CliArgs = CliArgs {
//         verbosity: matches
//             .args
//             .get("verbosity")
//             .and_then(|a| a.value.as_u64())
//             .and_then(|n| match n {
//                 0 => Some(LevelFilter::Error),
//                 1 => Some(LevelFilter::Warn),
//                 2 => Some(LevelFilter::Info),
//                 3 => Some(LevelFilter::Debug),
//                 4 => Some(LevelFilter::Trace),
//                 _ => None,
//             })
//             .unwrap_or(LevelFilter::Info),
//         server: matches
//             .args
//             .get("server")
//             .and_then(|a| a.value.as_bool())
//             .unwrap_or(false),
//         addr: matches
//             .args
//             .get("addr")
//             .and_then(|a| a.value.as_str())
//             .unwrap_or("localhost")
//             .to_string(),
//         port: matches
//             .args
//             .get("port")
//             .and_then(|a| a.value.as_u64())
//             .and_then(|port| {
//                 if port <= 65535 {
//                     return Some(port);
//                 }
//                 return None;
//             }),
//     };
//     return cli_args;
// }

// #[cfg_attr(mobile, tauri::mobile_entry_point)]
// pub fn run() {
//     tauri::Builder::default()
//         .plugin(tauri_plugin_cli::init())
//         .plugin(tauri_plugin_shell::init())
//         .plugin(
//             tauri_plugin_log::Builder::new()
//                 .level(tauri_plugin_log::log::LevelFilter::Info)
//                 .build(),
//         )
//         .setup(move |app| {
//             let args = parse_cli_args(app);
//             if args.server {
//                 log::info!("Booting up the web server application...");
//                 let (mut rx, mut _child) = app
//                     .shell()
//                     .sidecar("fullstack-web")
//                     .expect("Failed tpo setup `fullstack-web sidecar`")
//                     .arg(format!("--addr={}", args.addr))
//                     .arg(match args.port {
//                         Some(p) => format!("--port={}", p),
//                         None => String::from(""),
//                     })
//                     .spawn()
//                     .expect("Failed to spawn packaged node");
//                 tauri::async_runtime::spawn(async move {
//                     log::info!("Starting the web server logs...");
//                     while let Some(event) = rx.recv().await {
//                         if let CommandEvent::Stdout(line_bytes) = event {
//                             let line = String::from_utf8_lossy(&line_bytes).trim_end().to_string();
//                             if line.trim().is_empty() {
//                                 continue;
//                             }
//                             log::info!("fullstack-web: {}", line);
//                         }
//                     }
//                     log::info!("Web server stopped.");
//                 });
//             } else {
//                 log::info!("Booting up the application window...");
//                 WebviewWindowBuilder::new(
//                     app,
//                     "main".to_string(),
//                     WebviewUrl::App("index.html".into()),
//                 )
//                 .title("Localhost Example")
//                 .build()?;
//             }
//             Ok(())
//         })
//         .run(tauri::generate_context!())
//         .expect("error while running tauri application");
// }
