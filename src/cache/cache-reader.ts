/**
 * Cache Reader
 * Per data-model.md: Read, validate hash, validate schema, return typed entity
 */

import { promises as fs } from 'fs';
import { resolve } from 'path';
import { validateSchema, verifyHash, getVersionCompatibility } from '../utils/validation.js';
import { MonsterSchema } from '../schemas/monster-schema.js';
import { SpellSchema } from '../schemas/spell-schema.js';
import { ItemSchema } from '../schemas/item-schema.js';
import { SourceMetadataSchema, SourceMetadata } from '../schemas/metadata-schema.js';
import { z } from 'zod';

const CURRENT_SCHEMA_VERSION = '1.0.0';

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

export interface CachedEntity {
  data: any;
  metadata: SourceMetadata;
  warnings: string[];
}

/**
 * Read entity from cache with validation
 * Per contracts/research-agent.md: Validate hash and schema on read
 *
 * @param category - Entity category
 * @param entityName - Entity name (sanitized)
 * @param projectRoot - Project root directory
 * @returns Cached entity with metadata and any warnings
 * @throws Error if cache corrupt, invalid, or missing
 */
export async function readCacheEntry(
  category: string,
  entityName: string,
  projectRoot: string = process.cwd()
): Promise<CachedEntity> {
  const cacheDir = resolve(projectRoot, 'sources', '5etools', category);
  const entityPath = resolve(cacheDir, `${entityName}.json`);
  const metadataPath = resolve(cacheDir, `${entityName}.meta.json`);

  const warnings: string[] = [];

  console.log(`[Cache Reader] Reading from: ${entityPath}`);

  // Read entity and metadata files
  let entityJson: string;
  let metadataJson: string;

  try {
    entityJson = await fs.readFile(entityPath, 'utf-8');
  } catch (error) {
    throw new Error(`Cache file not found: ${entityPath}`);
  }

  try {
    metadataJson = await fs.readFile(metadataPath, 'utf-8');
  } catch (error) {
    throw new Error(`Metadata file not found: ${metadataPath}`);
  }

  // Parse metadata
  let metadata: SourceMetadata;
  try {
    const metadataObj = JSON.parse(metadataJson);
    const metaValidation = validateSchema(SourceMetadataSchema, metadataObj);
    if (!metaValidation.success) {
      throw new Error(
        `Metadata validation failed: ${JSON.stringify(metaValidation.error.format())}`
      );
    }
    metadata = metaValidation.data;
  } catch (error) {
    throw new Error(`Metadata parse/validation error: ${error}`);
  }

  // Verify hash
  console.log(`[Cache Reader] Verifying hash...`);
  const hashValid = verifyHash(entityJson, metadata.contentHash);
  if (!hashValid) {
    throw new Error(
      `Cache corruption detected for ${category}/${entityName}. ` +
      `Hash mismatch. Consider re-fetching with --force-refetch.`
    );
  }
  console.log(`[Cache Reader] Hash verification passed`);

  // Check schema version compatibility
  const compatibility = getVersionCompatibility(metadata.schemaVersion, CURRENT_SCHEMA_VERSION);
  if (compatibility === 'MAJOR_MISMATCH') {
    warnings.push(
      `Schema version mismatch: cached=${metadata.schemaVersion}, current=${CURRENT_SCHEMA_VERSION}. ` +
      `Re-fetch required for new schema.`
    );
  } else if (compatibility === 'MINOR_MISMATCH') {
    warnings.push(
      `Minor schema version difference: cached=${metadata.schemaVersion}, current=${CURRENT_SCHEMA_VERSION}. ` +
      `Cache may lack new fields.`
    );
  }

  // Parse entity data
  let data: any;
  try {
    data = JSON.parse(entityJson);
  } catch (error) {
    throw new Error(`Entity JSON parse error: ${error}`);
  }

  // Validate against current schema
  const schema = getSchemaForCategory(category);
  if (schema) {
    console.log(`[Cache Reader] Validating against ${category} schema...`);
    const validationResult = validateSchema(schema, data);
    if (!validationResult.success) {
      throw new Error(
        `Schema validation failed for cached ${category}/${entityName}: ` +
        JSON.stringify(validationResult.error.format(), null, 2)
      );
    }
    console.log(`[Cache Reader] Schema validation passed`);
    data = validationResult.data; // Use validated, typed data
  } else {
    console.log(`[Cache Reader] No schema for ${category}, skipping validation`);
  }

  // Log warnings
  if (warnings.length > 0) {
    console.log(`[Cache Reader] Warnings:`);
    warnings.forEach(w => console.log(`  - ${w}`));
  }

  console.log(`[Cache Reader] Successfully read ${category}/${entityName}`);
  console.log(`[Cache Reader] Fetched: ${metadata.fetchTimestamp}`);
  console.log(`[Cache Reader] Source: ${metadata.sourceUrl}`);

  return { data, metadata, warnings };
}
