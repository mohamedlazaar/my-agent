import { tool } from "ai";
import { simpleGit } from "simple-git";
import { z } from "zod";
import { shouldIncludeFile, isTextFile } from "./src/utils/file-matcher.js";
import type { ReviewConfig } from "./src/config/config.js";

const fileChange = z.object({
  rootDir: z.string().min(1).describe("The root directory"),
  config: z.object({
    excludePatterns: z.array(z.string()).optional(),
    includePatterns: z.array(z.string()).optional(),
    maxFiles: z.number().optional(),
  }).optional().describe("Configuration for file filtering"),
});

type FileChange = z.infer<typeof fileChange>;

async function getFileChangesInDirectory({ rootDir, config }: FileChange) {
  const git = simpleGit(rootDir);
  const summary = await git.diffSummary();
  const diffs: { file: string; diff: string }[] = [];

  // Default configuration if not provided
  const fileConfig = {
    excludePatterns: config?.excludePatterns || ["dist/**", "node_modules/**", "*.lock", "*.log"],
    includePatterns: config?.includePatterns || ["**/*"],
    maxFiles: config?.maxFiles || 50,
  };

  let processedFiles = 0;

  for (const file of summary.files) {
    // Check if we've reached the maximum number of files
    if (fileConfig.maxFiles && processedFiles >= fileConfig.maxFiles) {
      break;
    }

    // Skip if file doesn't match include/exclude patterns
    if (!shouldIncludeFile(file.file, fileConfig)) {
      continue;
    }

    // Skip non-text files
    if (!isTextFile(file.file)) {
      continue;
    }

    const diff = await git.diff(["--", file.file]);
    diffs.push({ file: file.file, diff });
    processedFiles++;
  }

  return diffs;
}

export const getFileChangesInDirectoryTool = tool({
  description: "Gets the code changes made in given directory",
  inputSchema: fileChange,
  execute: getFileChangesInDirectory,
});