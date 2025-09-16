import { z } from "zod";

// Configuration schema with validation
export const ReviewConfigSchema = z.object({
  excludePatterns: z.array(z.string()).default([]).describe("File patterns to exclude from review"),
  includePatterns: z.array(z.string()).default(["**/*"]).describe("File patterns to include in review"),
  severity: z.enum(["low", "medium", "high"]).default("medium").describe("Review severity level"),
  customPrompt: z.string().optional().describe("Custom prompt to override default system prompt"),
  maxFiles: z.number().positive().optional().describe("Maximum number of files to review"),
  apiKey: z.string().optional().describe("API key for the AI model"),
  model: z.string().default("models/gemini-2.5-flash").describe("AI model to use"),
  maxSteps: z.number().positive().default(10).describe("Maximum number of AI steps"),
});

export type ReviewConfig = z.infer<typeof ReviewConfigSchema>;

// Default configuration
export const DEFAULT_CONFIG: ReviewConfig = {
  excludePatterns: ["dist/**", "node_modules/**", "*.lock", "*.log"],
  includePatterns: ["**/*"],
  severity: "medium",
  maxFiles: 50,
  model: "models/gemini-2.5-flash",
  maxSteps: 10,
};

// Configuration validation
export function validateConfig(config: unknown): ReviewConfig {
  try {
    return ReviewConfigSchema.parse(config);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((err: z.ZodIssue) => 
        `${err.path.join('.')}: ${err.message}`
      ).join('\n');
      throw new Error(`Configuration validation failed:\n${errorMessages}`);
    }
    throw error;
  }
}

// Merge user config with defaults
export function mergeWithDefaults(userConfig: Partial<ReviewConfig>): ReviewConfig {
  return {
    ...DEFAULT_CONFIG,
    ...userConfig,
    excludePatterns: [
      ...DEFAULT_CONFIG.excludePatterns,
      ...(userConfig.excludePatterns || [])
    ],
    includePatterns: userConfig.includePatterns || DEFAULT_CONFIG.includePatterns,
  };
}
