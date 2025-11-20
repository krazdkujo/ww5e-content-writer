/**
 * Spell Schema
 * Per data-model.md: Spell-specific fields extending Base5eEntity
 */

import { z } from 'zod';
import { Base5eEntitySchema } from './base-entity-schema.js';

/**
 * Spell schema extending Base5eEntity
 * Defines structure for D&D 5E spell descriptions
 */
export const SpellSchema = Base5eEntitySchema.extend({
  level: z.number().int().min(0).max(9), // 0 = cantrip, 1-9 = spell levels
  school: z.enum(['A', 'C', 'D', 'E', 'I', 'N', 'T', 'V']), // Abjuration, Conjuration, Divination, Enchantment, Illusion, Necromancy, Transmutation, Evocation
  time: z.array(z.object({
    number: z.number(),
    unit: z.string(),
  })),
  range: z.object({
    type: z.string(),
    distance: z.object({
      type: z.string(),
      amount: z.number(),
    }).optional(),
  }),
  components: z.object({
    v: z.boolean().optional(), // Verbal
    s: z.boolean().optional(), // Somatic
    m: z.union([z.string(), z.object({ text: z.string() })]).optional(), // Material
  }),
  duration: z.array(z.object({
    type: z.string(),
    duration: z.object({
      type: z.string(),
      amount: z.number(),
    }).optional(),
  })),
  entries: z.array(z.string()),
  classes: z.object({
    fromClassList: z.array(z.object({
      name: z.string(),
      source: z.string(),
    })),
  }),
});

/**
 * TypeScript type inferred from Spell schema
 */
export type Spell = z.infer<typeof SpellSchema>;
