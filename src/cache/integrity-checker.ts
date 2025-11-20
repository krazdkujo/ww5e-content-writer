/**
 * Cache Integrity Checker
 *
 * Detects modified cache files by comparing stored hashes with recalculated hashes.
 * Ensures cache hasn't been tampered with or corrupted.
 */

import { readFile } from 'fs/promises';
import { calculateHash } from '../utils/cache.js';
import type { SourceMetadata } from '../schemas/metadata-schema.js';

/**
 * Integrity check result
 */
export interface IntegrityCheckResult {
  valid: boolean;
  expectedHash: string;
  actualHash: string;
  message: string;
}

/**
 * Check cache file integrity by comparing hashes
 */
export async function checkCacheIntegrity(
  entityPath: string,
  metadataPath: string
): Promise<IntegrityCheckResult> {
  try {
    // Read entity file and metadata
    const entityContent = await readFile(entityPath, 'utf-8');
    const metadataContent = await readFile(metadataPath, 'utf-8');
    const metadata: SourceMetadata = JSON.parse(metadataContent);

    // Recalculate hash
    const actualHash = calculateHash(entityContent);
    const expectedHash = metadata.contentHash;

    if (actualHash === expectedHash) {
      return {
        valid: true,
        expectedHash,
        actualHash,
        message: 'Cache integrity verified'
      };
    } else {
      return {
        valid: false,
        expectedHash,
        actualHash,
        message: 'Cache corruption detected: hash mismatch. File may have been modified or corrupted.'
      };
    }
  } catch (error) {
    return {
      valid: false,
      expectedHash: '',
      actualHash: '',
      message: `Integrity check failed: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Check integrity for all cache files in a category
 */
export async function checkCategoryIntegrity(
  categoryPath: string,
  entities: string[]
): Promise<Map<string, IntegrityCheckResult>> {
  const results = new Map<string, IntegrityCheckResult>();

  for (const entity of entities) {
    const entityPath = `${categoryPath}/${entity}.json`;
    const metadataPath = `${categoryPath}/${entity}.meta.json`;

    const result = await checkCacheIntegrity(entityPath, metadataPath);
    results.set(entity, result);
  }

  return results;
}

/**
 * Verify cache and provide recommendation
 */
export async function verifyCacheOrRefetch(
  entityPath: string,
  metadataPath: string,
  entityName: string,
  category: string
): Promise<{ valid: boolean; shouldRefetch: boolean; message: string }> {
  const result = await checkCacheIntegrity(entityPath, metadataPath);

  if (result.valid) {
    return {
      valid: true,
      shouldRefetch: false,
      message: 'Cache is valid'
    };
  }

  return {
    valid: false,
    shouldRefetch: true,
    message: `Cache corruption detected for ${entityName}. Run /dnd.research ${entityName} --category ${category} --force-refetch to repair.`
  };
}
