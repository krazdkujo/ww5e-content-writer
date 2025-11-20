// T014: File storage utilities for atomic writes and directory operations

import * as fs from 'fs';
import * as path from 'path';
import * as lockfile from 'proper-lockfile';

export async function ensureDirectory(dirPath: string): Promise<void> {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export async function atomicWrite(filePath: string, content: string): Promise<void> {
  const dir = path.dirname(filePath);
  await ensureDirectory(dir);

  const tempPath = `${filePath}.tmp`;

  try {
    // Write to temp file
    fs.writeFileSync(tempPath, content, 'utf-8');

    // Atomic rename
    fs.renameSync(tempPath, filePath);
  } catch (error) {
    // Clean up temp file on error
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    throw error;
  }
}

export async function atomicWriteJSON<T>(filePath: string, data: T): Promise<void> {
  const content = JSON.stringify(data, null, 2);
  await atomicWrite(filePath, content);
}

export async function readJSON<T>(filePath: string): Promise<T> {
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

export async function withFileLock<T>(
  filePath: string,
  operation: () => Promise<T>
): Promise<T> {
  let release: (() => Promise<void>) | null = null;

  try {
    // Ensure parent directory exists
    const dir = path.dirname(filePath);
    await ensureDirectory(dir);

    // Create lockfile if file doesn't exist
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '', 'utf-8');
    }

    // Acquire lock
    release = await lockfile.lock(filePath, {
      retries: {
        retries: 10,
        minTimeout: 100,
        maxTimeout: 1000,
      },
    });

    // Execute operation
    return await operation();
  } finally {
    // Release lock
    if (release) {
      await release();
    }
  }
}

export function createSymlinkOrCopy(target: string, linkPath: string): void {
  // Remove existing link/file
  if (fs.existsSync(linkPath)) {
    fs.unlinkSync(linkPath);
  }

  try {
    // Try symlink first (Unix/Mac)
    if (process.platform !== 'win32') {
      fs.symlinkSync(path.basename(target), linkPath);
    } else {
      // Fall back to copy on Windows
      fs.copyFileSync(target, linkPath);
    }
  } catch {
    // Fall back to copy if symlink fails
    fs.copyFileSync(target, linkPath);
  }
}
