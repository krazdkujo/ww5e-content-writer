/**
 * Validation Utilities
 * Per research.md: Use Zod for schema validation
 */

import { z } from 'zod';
import { calculateHash } from './cache.js';

/**
 * Validate data against Zod schema
 * Per research.md: Zod provides runtime type safety with detailed errors
 *
 * @param schema - Zod schema to validate against
 * @param data - Data to validate
 * @returns Validation result with typed data or error
 */
export function validateSchema<T extends z.ZodType>(
  schema: T,
  data: unknown
): { success: true; data: z.infer<T> } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
}

/**
 * Verify hash matches expected value
 * Per data-model.md: Detect cache corruption
 *
 * @param content - Content to hash
 * @param expectedHash - Expected SHA256 hash
 * @returns True if hash matches, false otherwise
 */
export function verifyHash(content: string, expectedHash: string): boolean {
  const actualHash = calculateHash(content);
  return actualHash === expectedHash;
}

/**
 * Compare semantic versions
 * Per data-model.md: Detect schema version drift
 *
 * @param version1 - Version string (X.Y.Z)
 * @param version2 - Version string (X.Y.Z)
 * @returns -1 if v1 < v2, 0 if equal, 1 if v1 > v2
 */
export function compareVersions(version1: string, version2: string): number {
  const v1Parts = version1.split('.').map(Number);
  const v2Parts = version2.split('.').map(Number);

  for (let i = 0; i < 3; i++) {
    if (v1Parts[i] > v2Parts[i]) return 1;
    if (v1Parts[i] < v2Parts[i]) return -1;
  }

  return 0; // Equal
}

/**
 * Get version compatibility level
 * Per data-model.md: MAJOR/MINOR/PATCH compatibility rules
 *
 * @param cachedVersion - Version from cached metadata
 * @param currentVersion - Current schema version
 * @returns Compatibility level
 */
export function getVersionCompatibility(
  cachedVersion: string,
  currentVersion: string
): 'COMPATIBLE' | 'MINOR_MISMATCH' | 'MAJOR_MISMATCH' {
  const cached = cachedVersion.split('.').map(Number);
  const current = currentVersion.split('.').map(Number);

  if (cached[0] !== current[0]) {
    return 'MAJOR_MISMATCH'; // Breaking changes - must re-fetch
  }

  if (cached[1] !== current[1]) {
    return 'MINOR_MISMATCH'; // Additive changes - may lack new fields
  }

  return 'COMPATIBLE'; // Same major.minor, fully compatible
}
