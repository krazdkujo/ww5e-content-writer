/**
 * File Locking with Stale Lock Detection
 *
 * Wrapper around proper-lockfile with enhanced stale lock detection and retry logic.
 * Prevents concurrent writes and handles crashed processes.
 */

import * as lockfile from 'proper-lockfile';
import { access, stat, unlink } from 'fs/promises';

/**
 * Lock options with stale detection
 */
export interface LockOptions {
  /** Maximum time to wait for lock (ms) */
  timeout?: number;
  /** Consider lock stale after this time (ms) */
  staleThreshold?: number;
  /** Update lock mtime every N ms */
  updateInterval?: number;
  /** Number of retry attempts */
  retries?: number;
}

/**
 * Default lock options
 */
const DEFAULT_LOCK_OPTIONS: Required<LockOptions> = {
  timeout: 60000,        // 60 seconds
  staleThreshold: 10000, // 10 seconds
  updateInterval: 5000,  // 5 seconds
  retries: 5
};

/**
 * Lock acquisition result
 */
export interface LockResult {
  success: boolean;
  release?: () => Promise<void>;
  error?: string;
}

/**
 * Acquire lock on file with stale detection
 */
export async function acquireLock(
  filePath: string,
  options: LockOptions = {}
): Promise<LockResult> {
  const opts = { ...DEFAULT_LOCK_OPTIONS, ...options };

  try {
    // Check for stale lock before attempting acquisition
    await checkAndRemoveStaleLock(filePath, opts.staleThreshold);

    // Acquire lock with proper-lockfile
    const release = await lockfile.lock(filePath, {
      retries: {
        retries: opts.retries,
        factor: 3,
        minTimeout: 1000,
        maxTimeout: opts.timeout,
        randomize: true
      },
      stale: opts.staleThreshold,
      update: opts.updateInterval
    });

    return {
      success: true,
      release
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Try to acquire lock, return immediately if unavailable
 */
export async function tryAcquireLock(filePath: string): Promise<LockResult> {
  try {
    const release = await lockfile.lock(filePath, {
      retries: 0 // No retries - fail immediately
    });

    return {
      success: true,
      release
    };
  } catch (error) {
    return {
      success: false,
      error: 'Lock unavailable (held by another process)'
    };
  }
}

/**
 * Check if file is locked
 */
export async function isLocked(filePath: string): Promise<boolean> {
  try {
    return await lockfile.check(filePath);
  } catch (error) {
    return false;
  }
}

/**
 * Check for stale lock and remove if found
 */
async function checkAndRemoveStaleLock(filePath: string, staleThreshold: number): Promise<void> {
  const lockPath = `${filePath}.lock`;

  try {
    // Check if lock file exists
    await access(lockPath);

    // Get lock file stats
    const stats = await stat(lockPath);
    const lockAge = Date.now() - stats.mtimeMs;

    // If lock is stale, remove it
    if (lockAge > staleThreshold) {
      console.warn(`[File Lock] Stale lock detected for ${filePath} (age: ${Math.round(lockAge / 1000)}s)`);
      console.warn(`[File Lock] Removing stale lock: ${lockPath}`);

      try {
        await unlink(lockPath);
        console.log(`[File Lock] Stale lock removed successfully`);
      } catch (unlinkError) {
        console.error(`[File Lock] Failed to remove stale lock: ${unlinkError}`);
      }
    }
  } catch (error) {
    // Lock file doesn't exist or can't be accessed - this is fine
    return;
  }
}

/**
 * Execute function with lock protection
 */
export async function withLock<T>(
  filePath: string,
  fn: () => Promise<T>,
  options: LockOptions = {}
): Promise<T> {
  const lockResult = await acquireLock(filePath, options);

  if (!lockResult.success) {
    throw new Error(`Failed to acquire lock for ${filePath}: ${lockResult.error}`);
  }

  try {
    return await fn();
  } finally {
    if (lockResult.release) {
      await lockResult.release();
    }
  }
}

/**
 * Get lock age if file is locked
 */
export async function getLockAge(filePath: string): Promise<number | null> {
  const lockPath = `${filePath}.lock`;

  try {
    await access(lockPath);
    const stats = await stat(lockPath);
    return Date.now() - stats.mtimeMs;
  } catch (error) {
    return null; // Lock doesn't exist
  }
}

/**
 * Format lock age for display
 */
export function formatLockAge(ageMs: number): string {
  const ageSec = Math.floor(ageMs / 1000);
  const ageMin = Math.floor(ageSec / 60);

  if (ageMin > 0) return `${ageMin} minute${ageMin > 1 ? 's' : ''}`;
  return `${ageSec} second${ageSec > 1 ? 's' : ''}`;
}
