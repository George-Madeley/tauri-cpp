import commandLineUsage from "command-line-usage";
import commandLineArgs from "command-line-args";
import fs from "fs";
import path from "path";

interface Options {
  webDir?: string;
  port?: number;
  help?: boolean;
  addr?: string;
}

const optionDefinitions: (
  | commandLineArgs.OptionDefinition
  | commandLineUsage.OptionDefinition
)[] = [
  {
    name: "web-dir",
    type: String,
    description:
      "Path to the web files directory (required). If relative, resolved from where the script was executed (process.cwd()).",
  },
  {
    name: "addr",
    alias: "a",
    type: String,
    defaultValue: "localhost",
    description: "Address to listen on (default localhost).",
  },
  {
    name: "port",
    alias: "p",
    type: Number,
    defaultValue: 80,
    description: "Port to listen on (default 80).",
  },
  {
    name: "help",
    alias: "h",
    type: Boolean,
    description: "Show this help message.",
  },
];

function printUsage(exitCode = 1) {
  const usage = commandLineUsage([
    {
      header: "Usage",
      content:
        "node index.js <webDir> [--port <n>]  (or -p <n>) [--addr <s>] (or -a <s>)",
    },
    {
      header: "Options",
      optionList: optionDefinitions,
    },
  ]);
  console.log(usage);
  process.exit(exitCode);
}

export default function parseArgs(): Required<Omit<Options, "help">> {
  let args: commandLineArgs.CommandLineOptions = {};
  try {
    args = commandLineArgs(optionDefinitions, {
      camelCase: true,
    });
  } catch (err) {
    console.error("Failed to parse command line arguments:", err);
    printUsage(1);
  }

  if (args.help) {
    printUsage(0);
  }

  let webDir = args.webDir;
  if (webDir && typeof webDir === "string") {
    // Resolve path: if relative, resolve against process.cwd()
    webDir = path.isAbsolute(webDir)
      ? webDir
      : path.resolve(process.cwd(), webDir);

    // Validate path exists and is a directory
    if (!fs.existsSync(webDir)) {
      console.error("Provided web files directory does not exist:", webDir);
      process.exit(1);
    }
    try {
      const stat = fs.statSync(webDir);
      if (!stat.isDirectory()) {
        console.error("Provided web files path is not a directory:", webDir);
        process.exit(1);
      }
    } catch (err) {
      console.error(
        "Unable to read the provided web files directory:",
        webDir,
        err
      );
      process.exit(1);
    }
  }

  const port = Number.isFinite(args.port as number)
    ? (args.port as number)
    : 80;
  const addr = String(args.addr);

  const options: Required<Omit<Options, "help">> = {
    webDir,
    addr,
    port,
  };
  return options;
}
