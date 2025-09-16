import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import type { ReviewConfig } from "./config.js";
import { validateConfig, mergeWithDefaults } from "./config.js";

// Configuration cache to avoid re-parsing
let configCache: ReviewConfig | null = null;
let lastConfigPath: string | null = null;

// Load configuration from file and environment variables
export async function loadConfig(configPath?: string): Promise<ReviewConfig> {
  const defaultConfigPath = configPath || "review.config.json";
  const resolvedPath = resolve(defaultConfigPath);
  
  // Return cached config if same path and cache exists
  if (configCache && lastConfigPath === resolvedPath) {
    return configCache;
  }
  
  let fileConfig: Partial<ReviewConfig> = {};
  
  // Load from config file if it exists
  if (existsSync(resolvedPath)) {
    try {
      const configContent = readFileSync(resolvedPath, "utf-8");
      fileConfig = JSON.parse(configContent);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to parse configuration file at ${resolvedPath}: ${errorMessage}`);
    }
  } else if (configPath) {
    // Only warn if a specific path was provided but doesn't exist
    console.warn(`Configuration file not found at ${resolvedPath}, using defaults and environment variables`);
  }
  
  // Load from environment variables (these take precedence)
  const envConfig = loadEnvironmentConfig();
  
  // Merge file config with environment config
  const mergedConfig = { ...fileConfig, ...envConfig };
  
  // Validate and merge with defaults
  const validatedConfig = validateConfig(mergedConfig);
  const finalConfig = mergeWithDefaults(validatedConfig);
  
  // Cache the result
  configCache = finalConfig;
  lastConfigPath = resolvedPath;
  
  return finalConfig;
}

// Load configuration from environment variables
function loadEnvironmentConfig(): Partial<ReviewConfig> {
  const envConfig: Partial<ReviewConfig> = {};
  
  if (process.env.REVIEW_API_KEY) {
    envConfig.apiKey = process.env.REVIEW_API_KEY;
  }
  
  if (process.env.REVIEW_MODEL) {
    envConfig.model = process.env.REVIEW_MODEL;
  }
  
  if (process.env.REVIEW_SEVERITY) {
    const severity = process.env.REVIEW_SEVERITY as "low" | "medium" | "high";
    if (["low", "medium", "high"].includes(severity)) {
      envConfig.severity = severity;
    }
  }
  
  if (process.env.REVIEW_MAX_FILES) {
    const maxFiles = parseInt(process.env.REVIEW_MAX_FILES, 10);
    if (!isNaN(maxFiles) && maxFiles > 0) {
      envConfig.maxFiles = maxFiles;
    }
  }
  
  if (process.env.REVIEW_MAX_STEPS) {
    const maxSteps = parseInt(process.env.REVIEW_MAX_STEPS, 10);
    if (!isNaN(maxSteps) && maxSteps > 0) {
      envConfig.maxSteps = maxSteps;
    }
  }
  
  if (process.env.REVIEW_CUSTOM_PROMPT) {
    envConfig.customPrompt = process.env.REVIEW_CUSTOM_PROMPT;
  }
  
  return envConfig;
}

// Create a sample configuration file
export function createSampleConfig(outputPath: string = "review.config.json"): void {
  const sampleConfig = {
    excludePatterns: [
      "dist/**",
      "node_modules/**",
      "*.lock",
      "*.log",
      "coverage/**",
      "*.min.js"
    ],
    includePatterns: [
      "**/*.ts",
      "**/*.js",
      "**/*.tsx",
      "**/*.jsx"
    ],
    severity: "medium",
    maxFiles: 50,
    model: "models/gemini-2.5-flash",
    maxSteps: 10,
    customPrompt: "You are an expert code reviewer. Focus on security, performance, and maintainability."
  };
  
  try {
    const configContent = JSON.stringify(sampleConfig, null, 2);
    require('fs').writeFileSync(outputPath, configContent);
    console.log(`Sample configuration created at ${outputPath}`);
  } catch (error) {
    throw new Error(`Failed to create sample configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
