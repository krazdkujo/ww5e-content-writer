/**
 * Custom Ability Models
 *
 * Represents user-specified abilities parsed from natural language input.
 * Supports multiple ability types with discriminated unions for type safety.
 */

import { z } from 'zod';

/**
 * Damage types in D&D 5E
 */
export type DamageType =
  | 'slashing'
  | 'piercing'
  | 'bludgeoning'
  | 'fire'
  | 'cold'
  | 'lightning'
  | 'poison'
  | 'acid'
  | 'thunder'
  | 'force'
  | 'necrotic'
  | 'radiant'
  | 'psychic';

/**
 * Ability range specification
 */
export interface AbilityRange {
  value: number;
  unit: 'feet' | 'touch' | 'self' | 'unlimited';
  shape?: 'cone' | 'line' | 'sphere' | 'cube' | 'cylinder' | 'single_target';
}

/**
 * Saving throw requirement
 */
export interface SavingThrow {
  dc: number;
  ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
  onSuccess?: 'half_damage' | 'no_effect' | 'ends_effect';
}

/**
 * Damage specification
 */
export interface Damage {
  dice: string; // e.g., "6d6", "2d8"
  bonus?: number;
  type: DamageType;
}

/**
 * Base ability properties
 */
interface BaseAbility {
  name: string;
  description: string;
  rawInput: string;
}

/**
 * Standard action (main action in combat)
 */
export interface ActionAbility extends BaseAbility {
  type: 'action';
  range?: AbilityRange;
  savingThrow?: SavingThrow;
  damage?: Damage;
  attackBonus?: number;
  attackType?: 'melee' | 'ranged' | 'melee_or_ranged';
}

/**
 * Bonus action (swift secondary action)
 */
export interface BonusActionAbility extends BaseAbility {
  type: 'bonus_action';
}

/**
 * Reaction (triggered action)
 */
export interface ReactionAbility extends BaseAbility {
  type: 'reaction';
  trigger: string;
}

/**
 * Passive trait
 */
export interface TraitAbility extends BaseAbility {
  type: 'trait';
  alwaysActive: boolean;
}

/**
 * Legendary action (powerful creatures only)
 */
export interface LegendaryActionAbility extends BaseAbility {
  type: 'legendary_action';
  cost: number; // Action cost (typically 1-3)
  range?: AbilityRange;
  damage?: Damage;
}

/**
 * Discriminated union for different ability types
 */
export type CustomAbility =
  | ActionAbility
  | BonusActionAbility
  | ReactionAbility
  | TraitAbility
  | LegendaryActionAbility;

// Zod Schemas for validation

export const DamageTypeSchema = z.enum([
  'slashing', 'piercing', 'bludgeoning',
  'fire', 'cold', 'lightning', 'poison', 'acid', 'thunder',
  'force', 'necrotic', 'radiant', 'psychic'
]);

export const AbilityRangeSchema = z.object({
  value: z.number().int().min(0),
  unit: z.enum(['feet', 'touch', 'self', 'unlimited']),
  shape: z.enum(['cone', 'line', 'sphere', 'cube', 'cylinder', 'single_target']).optional()
});

export const SavingThrowSchema = z.object({
  dc: z.number().int().min(1).max(30),
  ability: z.enum(['str', 'dex', 'con', 'int', 'wis', 'cha']),
  onSuccess: z.enum(['half_damage', 'no_effect', 'ends_effect']).optional()
});

export const DamageSchema = z.object({
  dice: z.string().regex(/^\d+d\d+$/),
  bonus: z.number().int().optional(),
  type: DamageTypeSchema
});

const BaseAbilitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  rawInput: z.string()
});

export const ActionAbilitySchema = BaseAbilitySchema.extend({
  type: z.literal('action'),
  range: AbilityRangeSchema.optional(),
  savingThrow: SavingThrowSchema.optional(),
  damage: DamageSchema.optional(),
  attackBonus: z.number().int().optional(),
  attackType: z.enum(['melee', 'ranged', 'melee_or_ranged']).optional()
});

export const BonusActionAbilitySchema = BaseAbilitySchema.extend({
  type: z.literal('bonus_action')
});

export const ReactionAbilitySchema = BaseAbilitySchema.extend({
  type: z.literal('reaction'),
  trigger: z.string()
});

export const TraitAbilitySchema = BaseAbilitySchema.extend({
  type: z.literal('trait'),
  alwaysActive: z.boolean()
});

export const LegendaryActionAbilitySchema = BaseAbilitySchema.extend({
  type: z.literal('legendary_action'),
  cost: z.number().int().min(1).max(3),
  range: AbilityRangeSchema.optional(),
  damage: DamageSchema.optional()
});

export const CustomAbilitySchema = z.discriminatedUnion('type', [
  ActionAbilitySchema,
  BonusActionAbilitySchema,
  ReactionAbilitySchema,
  TraitAbilitySchema,
  LegendaryActionAbilitySchema
]);

/**
 * Custom error for ability parsing failures
 */
export class CustomAbilityParseError extends Error {
  constructor(
    public readonly input: string,
    public readonly reason: string,
    public readonly suggestion: string
  ) {
    super(`Failed to parse custom ability: ${reason}`);
    this.name = 'CustomAbilityParseError';
  }
}
