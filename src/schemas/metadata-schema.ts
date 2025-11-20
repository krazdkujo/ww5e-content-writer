/**
 * Source Metadata Schema
 * Per data-model.md: Metadata accompanying each cached entity
 */

import { z } from 'zod';

/**
 * Source Metadata schema
 * Accompanies each cached entity file (.meta.json)
 * Enables determinism, cache validation, and integrity checks
 */
export const SourceMetadataSchema = z.object({
  sourceUrl: z.string().url(),
  fetchTimestamp: z.string().datetime(), // ISO 8601 timestamp
  contentHash: z.string().length(64), // SHA256 hash (64 hex characters)
  fetchingAgent: z.string().startsWith('/'), // Slash command that fetched (e.g., "/dnd.research")
  schemaVersion: z.string().regex(/^\d+\.\d+\.\d+$/), // Semantic versioning (X.Y.Z)
  fetchMethod: z.enum(['github', 'scrape']),
  harCacheFile: z.string().optional(), // Optional path to HAR cache if scraped
});

/**
 * TypeScript type inferred from SourceMetadata schema
 */
export type SourceMetadata = z.infer<typeof SourceMetadataSchema>;
