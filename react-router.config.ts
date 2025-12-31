import { type Config } from "@react-router/dev/config";
import fs from "fs";
import path from "path";

/**
 * Recursively traverse a directory and get all file paths.
 * @param dirPath - The directory to traverse
 * @returns An array of absolute file paths
 */
function getAllFiles(dirPath: string): string[] {
  let files: string[] = [];

  // Read all items in the current directory
  const items = fs.readdirSync(dirPath);

  for (const item of items) {
    const itemPath = path.join(dirPath, item);

    if (fs.lstatSync(itemPath).isDirectory()) {
      // If item is a directory, recursively get its files
      files = files.concat(getAllFiles(itemPath));
    } else {
      // If item is a file, add it to the list
      files.push(itemPath);
    }
  }

  return files;
}

/**
 * Move all files from the given directory (recursively) to its parent directory.
 * Files in the parent directory with the same name will be replaced.
 * @param dirPath - The path of the directory to move files from.
 */
async function moveFiles(dirPath: string): Promise<void> {
  try {
    // Resolve absolute paths
    const absoluteDirPath = path.resolve(dirPath);
    const parentDirPath = path.resolve(absoluteDirPath, "..");

    // Ensure the provided path is a directory
    if (
      !fs.existsSync(absoluteDirPath) ||
      !fs.lstatSync(absoluteDirPath).isDirectory()
    ) {
      throw new Error(`${absoluteDirPath} is not a valid directory.`);
    }

    // Get all files recursively in the directory
    const files = getAllFiles(absoluteDirPath);

    for (const filePath of files) {
      // Calculate destination file path in the parent directory
      const relativeFilePath = path.relative(absoluteDirPath, filePath);
      const destinationFilePath = path.join(parentDirPath, relativeFilePath);

      // Create destination directory if it doesn't exist
      const destinationDir = path.dirname(destinationFilePath);
      if (!fs.existsSync(destinationDir)) {
        fs.mkdirSync(destinationDir, { recursive: true });
      }

      // Move the file to the parent directory (replace if exists)
      fs.renameSync(filePath, destinationFilePath);
    }

    console.log("All files moved successfully!");
  } catch (error) {
    console.error("Error moving files:", error);
  }
}

const config: Config = {
  buildDirectory: `server/src/gen/${process.env.RENDER_MODE}`,
  serverBuildFile: "web.js",
  ssr: process.env.RENDER_MODE === "ssr",
  buildEnd: ({ reactRouterConfig }) => {
    moveFiles(reactRouterConfig.buildDirectory);
    fs.rmSync(reactRouterConfig.buildDirectory, {
      recursive: true,
      force: true,
    });
  },
};

export default config;
