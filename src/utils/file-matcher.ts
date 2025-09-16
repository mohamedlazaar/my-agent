import { minimatch } from "minimatch";

// Cache for compiled patterns to improve performance
const patternCache = new Map<string, (filePath: string) => boolean>();

// Create a compiled pattern matcher with caching
function createPatternMatcher(pattern: string): (filePath: string) => boolean {
  if (patternCache.has(pattern)) {
    return patternCache.get(pattern)!;
  }
  
  const matcher = (filePath: string) => minimatch(filePath, pattern);
  patternCache.set(pattern, matcher);
  return matcher;
}

// Check if a file path matches any of the given patterns
export function matchesPattern(filePath: string, patterns: string[]): boolean {
  if (patterns.length === 0) return false;
  
  return patterns.some(pattern => {
    const matcher = createPatternMatcher(pattern);
    return matcher(filePath);
  });
}

// Check if a file should be included based on include/exclude patterns
export function shouldIncludeFile(filePath: string, config: { includePatterns: string[]; excludePatterns: string[] }): boolean {
  // First check if file matches any include patterns
  const matchesInclude = config.includePatterns.length === 0 || matchesPattern(filePath, config.includePatterns);
  
  // If it doesn't match include patterns, exclude it
  if (!matchesInclude) return false;
  
  // Then check if file matches any exclude patterns
  const matchesExclude = matchesPattern(filePath, config.excludePatterns);
  
  // Include if it matches include patterns AND doesn't match exclude patterns
  return !matchesExclude;
}

// Filter files based on configuration with early termination
export function filterFiles(files: string[], config: { includePatterns: string[]; excludePatterns: string[] }): string[] {
  const result: string[] = [];
  
  for (const file of files) {
    if (shouldIncludeFile(file, config)) {
      result.push(file);
    }
  }
  
  return result;
}

// Get file extension from path
export function getFileExtension(filePath: string): string {
  const lastDot = filePath.lastIndexOf('.');
  return lastDot === -1 ? '' : filePath.substring(lastDot + 1);
}

// Check if file is a text file (for review purposes)
export function isTextFile(filePath: string): boolean {
  const textExtensions = [
    'ts', 'tsx', 'js', 'jsx', 'py', 'java', 'go', 'rs', 'cpp', 'c', 'h', 'hpp',
    'cs', 'php', 'rb', 'swift', 'kt', 'scala', 'sh', 'bash', 'zsh', 'fish',
    'json', 'yaml', 'yml', 'xml', 'html', 'css', 'scss', 'sass', 'less',
    'md', 'txt', 'sql', 'dockerfile', 'dockerignore', 'gitignore'
  ];
  
  const extension = getFileExtension(filePath).toLowerCase();
  return textExtensions.includes(extension);
}
