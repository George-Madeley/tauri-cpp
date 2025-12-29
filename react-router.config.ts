import type { Config } from "@react-router/dev/config";

export default {
  // Config options...
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: false,
  // Defaults to `app` but doesn't really make sense in the context of Tauri
  // where both the React and Rust layer make up the app; hence "frontend"
  appDirectory: "frontend",
} satisfies Config;
