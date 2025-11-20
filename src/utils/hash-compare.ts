/**
 * Hash Comparison Utility
 *
 * Compares file SHA256 hashes to verify determinism.
 * Used for testing that identical inputs produce identical outputs.
 */

import { readFile } from 'fs/promises';
import { calculateHash } from './cache.js';

/**
 * Hash comparison result
 */
export interface HashComparisonResult {
  identical: boolean;
  hash1: string;
  hash2: string;
  file1: string;
  file2: string;
  message: string;
}

/**
 * Compare hashes of two files
 */
export async function compareFileHashes(file1: string, file2: string): Promise<HashComparisonResult> {
  try {
    const content1 = await readFile(file1, 'utf-8');
    const content2 = await readFile(file2, 'utf-8');

    const hash1 = calculateHash(content1);
    const hash2 = calculateHash(content2);

    const identical = hash1 === hash2;

    return {
      identical,
      hash1,
      hash2,
      file1,
      file2,
      message: identical
        ? 'Files are identical (hashes match)'
        : 'Files differ (hash mismatch)'
    };
  } catch (error) {
    return {
      identical: false,
      hash1: '',
      hash2: '',
      file1,
      file2,
      message: `Error comparing files: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Verify determinism by running operation twice and comparing
 */
export async function verifyDeterminism(
  outputPath: string,
  rerunOutputPath: string
): Promise<{ deterministic: boolean; message: string }> {
  const result = await compareFileHashes(outputPath, rerunOutputPath);

  if (result.identical) {
    return {
      deterministic: true,
      message: `Determinism verified: outputs are identical (SHA256: ${result.hash1})`
    };
  }

  return {
    deterministic: false,
    message: `Determinism FAILED: outputs differ\n  First run:  ${result.hash1}\n  Second run: ${result.hash2}`
  };
}

/**
 * Compare hash against expected value
 */
export async function verifyFileHash(filePath: string, expectedHash: string): Promise<{ valid: boolean; message: string }> {
  try {
    const content = await readFile(filePath, 'utf-8');
    const actualHash = calculateHash(content);

    if (actualHash === expectedHash) {
      return {
        valid: true,
        message: `Hash verified: ${actualHash}`
      };
    }

    return {
      valid: false,
      message: `Hash mismatch:\n  Expected: ${expectedHash}\n  Actual:   ${actualHash}`
    };
  } catch (error) {
    return {
      valid: false,
      message: `Error reading file: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Calculate and display hash for a file (utility for debugging)
 */
export async function getFileHash(filePath: string): Promise<string> {
  const content = await readFile(filePath, 'utf-8');
  return calculateHash(content);
}

/**
 * Compare multiple files for determinism testing
 */
export async function compareMultipleRuns(runs: string[]): Promise<{
  allIdentical: boolean;
  hashes: string[];
  message: string;
}> {
  if (runs.length < 2) {
    return {
      allIdentical: false,
      hashes: [],
      message: 'Need at least 2 runs to compare'
    };
  }

  const hashes: string[] = [];

  for (const filePath of runs) {
    try {
      const hash = await getFileHash(filePath);
      hashes.push(hash);
    } catch (error) {
      return {
        allIdentical: false,
        hashes,
        message: `Error reading ${filePath}: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }

  const firstHash = hashes[0];
  const allIdentical = hashes.every(h => h === firstHash);

  if (allIdentical) {
    return {
      allIdentical: true,
      hashes,
      message: `All ${runs.length} runs are identical (SHA256: ${firstHash})`
    };
  }

  return {
    allIdentical: false,
    hashes,
    message: `Runs differ:\n${hashes.map((h, i) => `  Run ${i + 1}: ${h}`).join('\n')}`
  };
}
