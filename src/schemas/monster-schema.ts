/**
 * Monster Schema
 * Per data-model.md: Monster-specific fields extending Base5eEntity
 */

import { z } from 'zod';
import { Base5eEntitySchema } from './base-entity-schema.js';

/**
 * Monster schema extending Base5eEntity
 * Defines structure for D&D 5E monster stat blocks
 */
export const MonsterSchema = Base5eEntitySchema.extend({
  size: z.enum(['T', 'S', 'M', 'L', 'H', 'G']), // Tiny, Small, Medium, Large, Huge, Gargantuan
  type: z.union([
    z.string(),
    z.object({
      type: z.string(),
      tags: z.array(z.string()).optional(),
    }),
  ]),
  ac: z.union([
    z.string(),
    z.number(),
    z.array(z.union([
      z.number(),
      z.object({
        ac: z.number(),
        from: z.array(z.string()).optional(),
      }),
    ])),
  ]),
  hp: z.object({
    average: z.number().optional(),
    formula: z.string().optional(),
    special: z.string().optional(),
  }),
  speed: z.record(z.union([z.number(), z.string()])),
  // Ability scores (1-30 per data-model.md validation rules)
  str: z.number().int().min(1).max(30),
  dex: z.number().int().min(1).max(30),
  con: z.number().int().min(1).max(30),
  int: z.number().int().min(1).max(30),
  wis: z.number().int().min(1).max(30),
  cha: z.number().int().min(1).max(30),
  passive: z.number(), // Passive perception
  cr: z.union([z.number(), z.string()]), // Challenge rating (0, 1/8, 1/4, 1/2, 1-30)
  trait: z.array(z.object({
    name: z.string(),
    entries: z.array(z.string()),
  })).optional(),
  action: z.array(z.object({
    name: z.string(),
    entries: z.array(z.string()),
  })).optional(),
  legendary: z.array(z.object({
    name: z.string(),
    entries: z.array(z.string()),
  })).optional(),
});

/**
 * TypeScript type inferred from Monster schema
 */
export type Monster = z.infer<typeof MonsterSchema>;
