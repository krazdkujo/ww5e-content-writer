/**
 * Schema Version Compatibility Checker
 *
 * Checks if cached entities match current schema version.
 * Triggers re-fetch for MAJOR version mismatches, warns for MINOR/PATCH.
 */

import type { SourceMetadata } from '../schemas/metadata-schema.js';

/**
 * Current schema version (semantic versioning)
 */
export const CURRENT_SCHEMA_VERSION = '1.0.0';

/**
 * Version compatibility result
 */
export interface VersionCompatibilityResult {
  compatible: boolean;
  currentVersion: string;
  cachedVersion: string;
  versionDiff: VersionDiff;
  action: 'use' | 'warn' | 'refetch';
  message: string;
}

/**
 * Version difference analysis
 */
export interface VersionDiff {
  major: number;
  minor: number;
  patch: number;
}

/**
 * Parse semantic version string
 */
function parseVersion(version: string): { major: number; minor: number; patch: number } {
  const parts = version.split('.').map(Number);
  return {
    major: parts[0] || 0,
    minor: parts[1] || 0,
    patch: parts[2] || 0
  };
}

/**
 * Calculate version difference
 */
function calculateVersionDiff(current: string, cached: string): VersionDiff {
  const currentParsed = parseVersion(current);
  const cachedParsed = parseVersion(cached);

  return {
    major: currentParsed.major - cachedParsed.major,
    minor: currentParsed.minor - cachedParsed.minor,
    patch: currentParsed.patch - cachedParsed.patch
  };
}

/**
 * Check schema version compatibility
 */
export function checkVersionCompatibility(metadata: SourceMetadata): VersionCompatibilityResult {
  const currentVersion = CURRENT_SCHEMA_VERSION;
  const cachedVersion = metadata.schemaVersion;

  if (currentVersion === cachedVersion) {
    return {
      compatible: true,
      currentVersion,
      cachedVersion,
      versionDiff: { major: 0, minor: 0, patch: 0 },
      action: 'use',
      message: 'Schema versions match'
    };
  }

  const diff = calculateVersionDiff(currentVersion, cachedVersion);

  // MAJOR version mismatch - breaking changes, must re-fetch
  if (diff.major !== 0) {
    return {
      compatible: false,
      currentVersion,
      cachedVersion,
      versionDiff: diff,
      action: 'refetch',
      message: `MAJOR schema version mismatch (current: ${currentVersion}, cached: ${cachedVersion}). Breaking changes detected. Re-fetch required.`
    };
  }

  // MINOR version mismatch - new optional fields, can use but may be incomplete
  if (diff.minor !== 0) {
    return {
      compatible: true,
      currentVersion,
      cachedVersion,
      versionDiff: diff,
      action: 'warn',
      message: `MINOR schema version mismatch (current: ${currentVersion}, cached: ${cachedVersion}). Cached data may lack new optional fields. Consider re-fetching.`
    };
  }

  // PATCH version mismatch - bug fixes/clarifications, fully compatible
  if (diff.patch !== 0) {
    return {
      compatible: true,
      currentVersion,
      cachedVersion,
      versionDiff: diff,
      action: 'use',
      message: `PATCH schema version mismatch (current: ${currentVersion}, cached: ${cachedVersion}). Fully compatible.`
    };
  }

  return {
    compatible: true,
    currentVersion,
    cachedVersion,
    versionDiff: diff,
    action: 'use',
    message: 'Versions compatible'
  };
}

/**
 * Check if re-fetch is required based on version
 */
export function requiresRefetch(metadata: SourceMetadata): boolean {
  const result = checkVersionCompatibility(metadata);
  return result.action === 'refetch';
}

/**
 * Check if warning should be shown
 */
export function shouldWarn(metadata: SourceMetadata): boolean {
  const result = checkVersionCompatibility(metadata);
  return result.action === 'warn';
}

/**
 * Get version compatibility message for logging
 */
export function getVersionMessage(metadata: SourceMetadata): string {
  const result = checkVersionCompatibility(metadata);
  return result.message;
}
