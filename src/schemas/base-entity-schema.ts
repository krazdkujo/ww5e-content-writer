/**
 * Base 5e Entity Schema
 * Per data-model.md: Common fields across all 5e.tools entities
 */

import { z } from 'zod';

/**
 * Base schema for all 5e.tools entities
 * All entities (monsters, spells, items, etc.) share these common fields
 */
export const Base5eEntitySchema = z.object({
  name: z.string().min(1).max(100),
  source: z.string().min(1), // Source abbreviation (e.g., "MM", "PHB")
  page: z.number().int().positive().optional(),
  _copy: z.object({
    name: z.string(),
    source: z.string(),
  }).optional(),
});

/**
 * TypeScript type inferred from Base5eEntity schema
 */
export type Base5eEntity = z.infer<typeof Base5eEntitySchema>;
