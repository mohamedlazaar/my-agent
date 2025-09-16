#!/usr/bin/env bun
import { createSampleConfig, loadConfig } from "./config/loader.js";
import type { ReviewConfig } from "./config/config.js";

// CLI interface for configuration management
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case "init":
      try {
        createSampleConfig("review.config.json");
        console.log("✅ Sample configuration created at review.config.json");
        console.log("📝 Edit the file to customize your review settings");
        console.log("🔧 You can also set environment variables (see env.example)");
      } catch (error) {
        console.error("❌ Failed to create configuration:", error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
      }
      break;

    case "validate":
      try {
        const config = await loadConfig();
        console.log("✅ Configuration is valid");
        console.log("📊 Current settings:");
        console.log(`   Severity: ${config.severity}`);
        console.log(`   Max files: ${config.maxFiles}`);
        console.log(`   Model: ${config.model}`);
        console.log(`   Exclude patterns: ${config.excludePatterns.length} patterns`);
        console.log(`   Include patterns: ${config.includePatterns.length} patterns`);
      } catch (error) {
        console.error("❌ Configuration validation failed:", error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
      }
      break;

    case "help":
    default:
      console.log("Code Review Agent - Configuration Management");
      console.log("");
      console.log("Commands:");
      console.log("  init     - Create a sample configuration file");
      console.log("  validate - Validate the current configuration");
      console.log("  help     - Show this help message");
      console.log("");
      console.log("Examples:");
      console.log("  bun run src/cli.ts init");
      console.log("  bun run src/cli.ts validate");
      break;
  }
}

main().catch(console.error);
