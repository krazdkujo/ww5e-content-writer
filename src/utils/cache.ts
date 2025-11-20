/**
 * Cache Utilities
 * Per research.md: Use proper-lockfile for file locking, SHA256 for hashing
 */

import { createHash } from 'crypto';
import lockfile from 'proper-lockfile';
import { promises as fs } from 'fs';

/**
 * Calculate SHA256 hash of content
 * Used for cache integrity verification per data-model.md
 *
 * @param content - Content to hash (string or Buffer)
 * @returns 64-character hex string (SHA256 hash)
 */
export function calculateHash(content: string | Buffer): string {
  return createHash('sha256').update(content).digest('hex');
}

/**
 * Lock file options per research.md recommendations
 * - Exponential backoff with 5 retries
 * - 10-second stale timeout
 * - 5-second update interval
 */
const LOCK_OPTIONS: lockfile.LockOptions = {
  retries: {
    retries: 5,
    factor: 3, // Exponential backoff multiplier
    minTimeout: 1000, // Start with 1-second delay
    maxTimeout: 60000, // Cap at 60 seconds
    randomize: true, // Add jitter to prevent thundering herd
  },
  stale: 10000, // Consider lock stale after 10 seconds
  update: 5000, // Update mtime every 5 seconds
};

/**
 * Acquire lock for cache file write
 * Per research.md: Use proper-lockfile with atomic mkdir strategy
 *
 * @param filePath - Path to file to lock
 * @returns Release function to unlock file
 */
export async function lockCacheFile(filePath: string): Promise<() => Promise<void>> {
  return await lockfile.lock(filePath, LOCK_OPTIONS);
}

/**
 * Read file content and calculate hash
 *
 * @param filePath - Path to file
 * @returns Object with content and hash
 */
export async function readAndHash(filePath: string): Promise<{ content: string; hash: string }> {
  const content = await fs.readFile(filePath, 'utf-8');
  const hash = calculateHash(content);
  return { content, hash };
}

/**
 * Write file atomically (write to temp, then rename)
 * Per data-model.md: Ensures atomic cache writes
 *
 * @param filePath - Path to file
 * @param content - Content to write
 */
export async function atomicWrite(filePath: string, content: string): Promise<void> {
  const tempPath = `${filePath}.tmp`;
  await fs.writeFile(tempPath, content, 'utf-8');
  await fs.rename(tempPath, filePath);
}
