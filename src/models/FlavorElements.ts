/**
 * Flavor Elements Model
 *
 * Container for narrative flavor sections that describe NPC appearance,
 * behavior, personality, and lair.
 */

import { z } from 'zod';

/**
 * Source of flavor content (auto-generated vs user-provided)
 */
export type FlavorSource = 'auto-generated' | 'user-provided' | 'mixed';

/**
 * Flavor sections for NPC narrative description
 */
export interface FlavorElements {
  /** Physical description (height, appearance, distinguishing features) */
  appearance?: string;

  /** Combat and non-combat behavior patterns */
  behavior?: string;

  /** Personality traits, motivations, speech patterns */
  personality?: string;

  /** Lair description (for high-CR creatures) */
  lairDescription?: string;

  /** Tags indicating which sections were auto-generated vs. custom */
  generationMetadata: {
    appearanceSource: FlavorSource;
    behaviorSource: FlavorSource;
    personalitySource: FlavorSource;
  };
}

// Zod Schema for validation

const FlavorSourceSchema = z.enum(['auto-generated', 'user-provided', 'mixed']);

export const FlavorElementsSchema = z.object({
  appearance: z.string().optional(),
  behavior: z.string().optional(),
  personality: z.string().optional(),
  lairDescription: z.string().optional(),
  generationMetadata: z.object({
    appearanceSource: FlavorSourceSchema,
    behaviorSource: FlavorSourceSchema,
    personalitySource: FlavorSourceSchema
  })
});
