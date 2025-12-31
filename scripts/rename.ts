import commandLineUsage from "command-line-usage";
import commandLineArgs from "command-line-args";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const optionDefinitions: (
  | commandLineArgs.OptionDefinition
  | commandLineUsage.OptionDefinition
)[] = [
  {
    name: "bin",
    type: String,
    defaultOption: true,
    description: "The binary file to rename",
  },
];

function printUsage(exitCode = 1) {
  const usage = commandLineUsage([
    {
      header: "Usage",
      content: "node rename.js <bin>",
    },
    {
      header: "Options",
      optionList: optionDefinitions,
    },
  ]);
  console.log(usage);
  process.exit(exitCode);
}

function main() {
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

  if (!args.bin || typeof args.bin !== "string") {
    console.error("Missing required bin argument.");
    printUsage(1);
  }

  // Resolve path: if relative, resolve against process.cwd()
  const ext = process.platform === "win32" ? ".exe" : "";
  const bin: string =
    (path.isAbsolute(args.bin as string)
      ? args.bin
      : path.resolve(process.cwd(), args.bin)) + ext;

  // Validate path exists and is a directory
  if (!fs.existsSync(bin)) {
    console.error("Provided bin file does not exist:", bin);
    process.exit(1);
  }
  try {
    const stat = fs.statSync(bin);
    if (!stat.isFile()) {
      console.error("Provided bin file is not a file:", bin);
      process.exit(1);
    }
  } catch (err) {
    console.error("Unable to read the provided bin file:", bin, err);
    process.exit(1);
  }

  const name = path.basename(bin, ext);
  const rustInfo = execSync("rustc -vV").toString();
  const targetTriple = /host: (\S+)/g.exec(rustInfo)?.at(1);
  if (!targetTriple) {
    console.error("Failed to determine platform target triple");
  }
  // TODO: create `src-tauri/binaries` dir
  const binDir = path.join(__dirname, "..", "src-tauri", "bin");
  console.log(binDir);
  if (!fs.existsSync(binDir)) {
    fs.mkdirSync(binDir, { recursive: true });
  }
  fs.renameSync(bin, path.join(binDir, `${name}-${targetTriple}${ext}`));
}

main();
