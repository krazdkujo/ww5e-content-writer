/**
 * Slug Generator Utility
 * Generates filesystem-safe slugs from text with truncation and collision handling
 */

import { existsSync } from 'fs';
import { join } from 'path';
import { createHash } from 'crypto';

/** Maximum slug length to ensure filesystem compatibility */
const MAX_SLUG_LENGTH = 50;

/**
 * Generate a filesystem-safe slug from input text
 * @param input - The text to convert to a slug
 * @returns A lowercase, hyphenated slug with special characters removed
 */
export function generateSlug(input: string): string {
  let slug = input
    .toLowerCase()
    .replace(/\s+/g, '-')           // Replace whitespace with hyphens
    .replace(/[^a-z0-9-]/g, '')     // Remove non-alphanumeric except hyphens
    .replace(/-+/g, '-')            // Collapse consecutive hyphens
    .replace(/^-|-$/g, '');         // Remove leading/trailing hyphens

  // Handle truncation with hash suffix for uniqueness
  if (slug.length > MAX_SLUG_LENGTH) {
    const hash = createHash('md5').update(input).digest('hex').slice(0, 4);
    slug = slug.slice(0, MAX_SLUG_LENGTH - 5) + '-' + hash;
  }

  return slug;
}

/**
 * Find a unique slug by appending version numbers if conflicts exist
 * @param baseName - The base name to generate a slug from
 * @param baseDir - The directory to check for conflicts
 * @returns A unique slug that doesn't conflict with existing directories
 */
export function findUniqueSlug(baseName: string, baseDir: string): string {
  const baseSlug = generateSlug(baseName);
  let slug = baseSlug;
  let suffix = 2;

  // Check for existing directories and append suffix if needed
  while (existsSync(join(baseDir, slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}
