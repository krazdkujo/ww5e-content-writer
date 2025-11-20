/**
 * Cache Writer
 * Per data-model.md: Lock, validate, hash, write entity + metadata atomically
 */

import { promises as fs } from 'fs';
import { resolve, dirname } from 'path';
import { lockCacheFile, calculateHash, atomicWrite } from '../utils/cache.js';
import { validateSchema } from '../utils/validation.js';
import { MonsterSchema } from '../schemas/monster-schema.js';
import { SpellSchema } from '../schemas/spell-schema.js';
import { ItemSchema } from '../schemas/item-schema.js';
import { SourceMetadataSchema, SourceMetadata } from '../schemas/metadata-schema.js';
import { z } from 'zod';

const SCHEMA_VERSION = '1.0.0';

/**
 * Get appropriate schema for category
 */
function getSchemaForCategory(category: string): z.ZodType | null {
  const schemas: Record<string, z.ZodType> = {
    monsters: MonsterSchema,
    spells: SpellSchema,
    items: ItemSchema,
  };
  return schemas[category] || null;
}

/**
 * Write entity to cache with metadata
 * Per contracts/research-agent.md: Atomic cache writes with locking
 *
 * @param category - Entity category
 * @param entityName - Entity name (sanitized)
 * @param data - Entity data to cache
 * @param sourceUrl - Source URL where data was fetched
 * @param fetchMethod - Method used to fetch (github or scrape)
 * @param fetchingAgent - Agent that performed the fetch (e.g., "/dnd.research")
 * @param projectRoot - Project root directory
 */
export async function writeCacheEntry(
  category: string,
  entityName: string,
  data: any,
  sourceUrl: string,
  fetchMethod: 'github' | 'scrape',
  fetchingAgent: string,
  projectRoot: string = process.cwd()
): Promise<void> {
  const cacheDir = resolve(projectRoot, 'sources', '5etools', category);
  const entityPath = resolve(cacheDir, `${entityName}.json`);
  const metadataPath = resolve(cacheDir, `${entityName}.meta.json`);

  // Ensure cache directory exists
  await fs.mkdir(cacheDir, { recursive: true });

  console.log(`[Cache Writer] Writing to: ${entityPath}`);

  // Create placeholder file if it doesn't exist (required by proper-lockfile)
  try {
    await fs.access(entityPath);
  } catch {
    await fs.writeFile(entityPath, '', 'utf-8');
  }

  // Acquire lock
  const release = await lockCacheFile(entityPath);

  try {
    // Check if another agent wrote while we were waiting for lock
    try {
      await fs.access(entityPath);
      console.log(`[Cache Writer] File exists (written by another agent), validating...`);
      const existing = JSON.parse(await fs.readFile(entityPath, 'utf-8'));
      const existingMeta = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));

      // Validate existing cache
      const schema = getSchemaForCategory(category);
      if (schema) {
        const validationResult = validateSchema(schema, existing);
        if (validationResult.success) {
          console.log(`[Cache Writer] Existing cache valid, skipping write`);
          return; // Cache already written and valid
        }
      }
    } catch {
      // File doesn't exist or is invalid, proceed with write
    }

    // Validate data against schema
    const schema = getSchemaForCategory(category);
    if (schema) {
      console.log(`[Cache Writer] Validating against ${category} schema...`);
      const validationResult = validateSchema(schema, data);
      if (!validationResult.success) {
        throw new Error(
          `Schema validation failed for ${category}/${entityName}: ` +
          JSON.stringify(validationResult.error.format(), null, 2)
        );
      }
      console.log(`[Cache Writer] Schema validation passed`);
    } else {
      console.log(`[Cache Writer] No schema for ${category}, skipping validation`);
    }

    // Calculate hash
    const entityJson = JSON.stringify(data, null, 2);
    const contentHash = calculateHash(entityJson);
    console.log(`[Cache Writer] Calculated hash: ${contentHash}`);

    // Create metadata
    const metadata: SourceMetadata = {
      sourceUrl,
      fetchTimestamp: new Date().toISOString(),
      contentHash,
      fetchingAgent,
      schemaVersion: SCHEMA_VERSION,
      fetchMethod,
    };

    // Validate metadata against schema
    const metaValidation = validateSchema(SourceMetadataSchema, metadata);
    if (!metaValidation.success) {
      throw new Error(
        `Metadata validation failed: ` +
        JSON.stringify(metaValidation.error.format(), null, 2)
      );
    }

    // Write entity and metadata atomically
    await atomicWrite(entityPath, entityJson);
    await atomicWrite(metadataPath, JSON.stringify(metadata, null, 2));

    console.log(`[Cache Writer] Successfully cached ${category}/${entityName}`);
    console.log(`[Cache Writer] Entity: ${entityPath}`);
    console.log(`[Cache Writer] Metadata: ${metadataPath}`);
  } finally {
    // Always release lock
    await release();
  }
}
