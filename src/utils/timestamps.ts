/**
 * Deterministic Timestamp Handling
 *
 * Ensures timestamps are only used in metadata files, never in content filenames.
 * This guarantees deterministic output - same inputs always produce same file paths.
 */

/**
 * Generate ISO 8601 timestamp for metadata
 *
 * IMPORTANT: Only use for metadata files (.meta.json), NEVER for content filenames.
 */
export function getMetadataTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Get date-only string (YYYY-MM-DD) for documentation dates
 *
 * Safe to use in markdown frontmatter for human-readable dates.
 */
export function getDateOnly(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Format timestamp for display in logs
 */
export function formatTimestampForLog(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

/**
 * Calculate age of cached file in milliseconds
 */
export function getCacheAge(fetchTimestamp: string): number {
  const fetchDate = new Date(fetchTimestamp);
  const now = new Date();
  return now.getTime() - fetchDate.getTime();
}

/**
 * Calculate age in human-readable format
 */
export function formatCacheAge(fetchTimestamp: string): string {
  const ageMs = getCacheAge(fetchTimestamp);
  const ageSec = Math.floor(ageMs / 1000);
  const ageMin = Math.floor(ageSec / 60);
  const ageHour = Math.floor(ageMin / 60);
  const ageDay = Math.floor(ageHour / 24);

  if (ageDay > 0) return `${ageDay} day${ageDay > 1 ? 's' : ''} ago`;
  if (ageHour > 0) return `${ageHour} hour${ageHour > 1 ? 's' : ''} ago`;
  if (ageMin > 0) return `${ageMin} minute${ageMin > 1 ? 's' : ''} ago`;
  return `${ageSec} second${ageSec > 1 ? 's' : ''} ago`;
}

/**
 * Check if cache is stale (older than threshold)
 */
export function isCacheStale(fetchTimestamp: string, staleThresholdMs: number = 7 * 24 * 60 * 60 * 1000): boolean {
  const age = getCacheAge(fetchTimestamp);
  return age > staleThresholdMs;
}

/**
 * Validate timestamp is valid ISO 8601
 */
export function isValidTimestamp(timestamp: string): boolean {
  const date = new Date(timestamp);
  return !isNaN(date.getTime()) && date.toISOString() === timestamp;
}

/**
 * CRITICAL: Filename generation WITHOUT timestamps
 *
 * All content filenames must be deterministic - based only on entity name and type.
 * Timestamps are forbidden in filenames to ensure reproducibility.
 */
export function generateContentFilename(entityName: string, contentType: 'research' | 'flavored' | 'stat-block'): string {
  const sanitized = entityName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');

  switch (contentType) {
    case 'research':
      return `${sanitized}-research.md`;
    case 'flavored':
      return `${sanitized}-flavored.md`;
    case 'stat-block':
      return `${sanitized}.md`;
    default:
      return `${sanitized}.md`;
  }
}

/**
 * Generate cache filename (deterministic, no timestamps)
 */
export function generateCacheFilename(entityName: string, extension: 'json' | 'meta.json'): string {
  const sanitized = entityName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
  return `${sanitized}.${extension}`;
}
