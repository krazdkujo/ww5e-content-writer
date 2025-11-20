/**
 * Citation Resolver Utility
 * Per Constitution Principle I: All citations must resolve to files in /sources/
 */

import { promises as fs } from 'fs';
import { resolve, isAbsolute } from 'path';

/**
 * Resolve citation path to absolute path
 * Per data-model.md: Citations formatted as "Source: /sources/5etools/{category}/{name}.json"
 *
 * @param citationPath - Citation path (may be relative or absolute)
 * @param projectRoot - Project root directory (defaults to process.cwd())
 * @returns Absolute path to cited file
 */
export function resolveCitation(citationPath: string, projectRoot: string = process.cwd()): string {
  // Remove "Source: " prefix if present
  const cleanPath = citationPath.replace(/^Source:\s*/, '').trim();

  // Convert to absolute path
  if (isAbsolute(cleanPath)) {
    return cleanPath;
  }

  // Resolve relative to project root
  return resolve(projectRoot, cleanPath.replace(/^\//, ''));
}

/**
 * Check if citation path exists
 *
 * @param citationPath - Citation path
 * @param projectRoot - Project root directory
 * @returns True if file exists, false otherwise
 */
export async function citationExists(citationPath: string, projectRoot?: string): Promise<boolean> {
  try {
    const absolutePath = resolveCitation(citationPath, projectRoot);
    await fs.access(absolutePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extract all citations from markdown content
 * Per data-model.md: Citations formatted as "Source: /sources/..."
 *
 * @param content - Markdown content
 * @returns Array of citation paths found
 */
export function extractCitations(content: string): string[] {
  const citationRegex = /Source:\s*([^\n]+)/g;
  const matches: string[] = [];
  let match;

  while ((match = citationRegex.exec(content)) !== null) {
    matches.push(match[1].trim());
  }

  return matches;
}

/**
 * Validate all citations in content resolve to existing files
 * Per Constitution Principle III: Pre-commit hooks validate citation resolution
 *
 * @param content - Markdown content with citations
 * @param projectRoot - Project root directory
 * @returns Object with validation result and missing citations
 */
export async function validateCitations(
  content: string,
  projectRoot?: string
): Promise<{ valid: boolean; missingCitations: string[] }> {
  const citations = extractCitations(content);
  const missingCitations: string[] = [];

  for (const citation of citations) {
    const exists = await citationExists(citation, projectRoot);
    if (!exists) {
      missingCitations.push(citation);
    }
  }

  return {
    valid: missingCitations.length === 0,
    missingCitations,
  };
}

/**
 * Sanitize entity name to prevent path traversal
 * Per contracts/research-agent.md: Only alphanumeric + hyphens allowed
 *
 * @param entityName - Raw entity name from user input
 * @returns Sanitized entity name safe for file paths
 */
export function sanitizeEntityName(entityName: string): string {
  // Convert to lowercase, replace spaces with hyphens, remove unsafe characters
  return entityName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}
