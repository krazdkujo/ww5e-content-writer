/**
 * Citation Validator
 *
 * Verifies all Source: citations in generated content resolve to existing cache files.
 * Ensures content is fully traceable and reproducible.
 */

import { access } from 'fs/promises';
import { resolve } from 'path';

/**
 * Citation validation result
 */
export interface CitationValidationResult {
  valid: boolean;
  citations: CitationCheck[];
  errors: string[];
}

/**
 * Individual citation check
 */
export interface CitationCheck {
  citation: string;
  resolvedPath: string;
  exists: boolean;
  lineNumber?: number;
}

/**
 * Extract all citations from markdown content
 */
export function extractCitations(content: string): Array<{ citation: string; lineNumber: number }> {
  const citations: Array<{ citation: string; lineNumber: number }> = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/(?:^|\s)Source:\s*(.+?)$/i);

    if (match) {
      citations.push({
        citation: match[1].trim(),
        lineNumber: i + 1
      });
    }
  }

  return citations;
}

/**
 * Validate all citations in content
 */
export async function validateCitations(content: string, basePath: string = process.cwd()): Promise<CitationValidationResult> {
  const extracted = extractCitations(content);
  const checks: CitationCheck[] = [];
  const errors: string[] = [];

  if (extracted.length === 0) {
    errors.push('No source citations found in content');
    return {
      valid: false,
      citations: [],
      errors
    };
  }

  for (const { citation, lineNumber } of extracted) {
    // Resolve citation path (handle both absolute and relative)
    const citationPath = citation.startsWith('/')
      ? resolve(basePath, citation.slice(1))
      : resolve(basePath, citation);

    // Check if file exists
    let exists = false;
    try {
      await access(citationPath);
      exists = true;
    } catch (error) {
      exists = false;
    }

    checks.push({
      citation,
      resolvedPath: citationPath,
      exists,
      lineNumber
    });

    if (!exists) {
      errors.push(`Line ${lineNumber}: Citation not found: ${citation} (resolved to: ${citationPath})`);
    }
  }

  return {
    valid: errors.length === 0,
    citations: checks,
    errors
  };
}

/**
 * Validate specific citation path
 */
export async function validateCitationPath(citationPath: string, basePath: string = process.cwd()): Promise<boolean> {
  const resolvedPath = citationPath.startsWith('/')
    ? resolve(basePath, citationPath.slice(1))
    : resolve(basePath, citationPath);

  try {
    await access(resolvedPath);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Extract source citation from content (first occurrence)
 */
export function extractPrimarySource(content: string): string | null {
  const match = content.match(/(?:^|\s)Source:\s*(.+?)$/im);
  return match ? match[1].trim() : null;
}

/**
 * Validate source citations format
 */
export function validateCitationFormat(citation: string): { valid: boolean; error?: string } {
  // Expected format: /sources/5etools/{category}/{entity}.json
  const pattern = /^\/sources\/5etools\/(monsters|spells|items|classes|races|backgrounds|feats)\/[a-z0-9-]+\.json$/;

  if (pattern.test(citation)) {
    return { valid: true };
  }

  return {
    valid: false,
    error: `Invalid citation format: ${citation}. Expected: /sources/5etools/{category}/{entity}.json`
  };
}

/**
 * Check for broken citations in multiple files
 */
export async function checkMultipleFiles(
  filePaths: string[],
  basePath: string = process.cwd()
): Promise<Map<string, CitationValidationResult>> {
  const results = new Map<string, CitationValidationResult>();

  for (const filePath of filePaths) {
    try {
      const { readFile } = await import('fs/promises');
      const content = await readFile(filePath, 'utf-8');
      const result = await validateCitations(content, basePath);
      results.set(filePath, result);
    } catch (error) {
      results.set(filePath, {
        valid: false,
        citations: [],
        errors: [`Error reading file: ${error instanceof Error ? error.message : String(error)}`]
      });
    }
  }

  return results;
}
