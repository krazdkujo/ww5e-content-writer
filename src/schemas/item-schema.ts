/**
 * Item Schema
 * Per data-model.md: Item-specific fields extending Base5eEntity
 */

import { z } from 'zod';
import { Base5eEntitySchema } from './base-entity-schema.js';

/**
 * Item schema extending Base5eEntity
 * Defines structure for D&D 5E magic items and equipment
 */
export const ItemSchema = Base5eEntitySchema.extend({
  type: z.string(), // Weapon, armor, potion, wondrous item, etc.
  rarity: z.enum(['none', 'common', 'uncommon', 'rare', 'very rare', 'legendary', 'artifact']),
  weight: z.number().optional(),
  value: z.number().optional(), // In copper pieces
  entries: z.array(z.string()),
});

/**
 * TypeScript type inferred from Item schema
 */
export type Item = z.infer<typeof ItemSchema>;
