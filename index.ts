import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "./prompts";
import { getFileChangesInDirectoryTool } from "./tools";
import { loadConfig } from "./src/config/loader.js";
import type { ReviewConfig } from "./src/config/config.js";

const codeReviewAgent = async (prompt: string, config?: ReviewConfig) => {
  // Load configuration if not provided
  const reviewConfig = config || await loadConfig();
  
  // Use custom prompt if provided in config
  const systemPrompt = reviewConfig.customPrompt || SYSTEM_PROMPT;
  
  const result = streamText({
    model: google(reviewConfig.model),
    prompt,
    system: systemPrompt,
    tools: {
      getFileChangesInDirectoryTool: getFileChangesInDirectoryTool,
    },
    stopWhen: stepCountIs(reviewConfig.maxSteps),
  });

  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }
};

// Main execution function
async function main() {
  try {
    const config = await loadConfig();
    
    console.log("🔧 Configuration loaded successfully");
    console.log(`📊 Review settings:`);
    console.log(`   Severity: ${config.severity}`);
    console.log(`   Max files: ${config.maxFiles}`);
    console.log(`   Model: ${config.model}`);
    console.log(`   Exclude patterns: ${config.excludePatterns.length} patterns`);
    console.log(`   Include patterns: ${config.includePatterns.length} patterns`);
    console.log("");
    
    await codeReviewAgent(
      "Review the code changes in '../my-agent' directory, make your reviews and suggestions file by file",
      config
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("❌ Failed to load configuration:", errorMessage);
    console.log("");
    console.log("💡 Troubleshooting tips:");
    console.log("   • Run 'bun run config:init' to create a sample configuration");
    console.log("   • Run 'bun run config:validate' to check your configuration");
    console.log("   • Check that your API key is set in environment variables");
    console.log("");
    console.log("🔄 Using default configuration...");
    
    await codeReviewAgent(
      "Review the code changes in '../my-agent' directory, make your reviews and suggestions file by file"
    );
  }
}

// Run the main function
main().catch((error) => {
  console.error("💥 Unexpected error:", error instanceof Error ? error.message : 'Unknown error');
  process.exit(1);
});