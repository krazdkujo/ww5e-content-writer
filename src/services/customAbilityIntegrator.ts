/**
 * Custom Ability Integrator Service
 *
 * Parses natural language ability descriptions into structured CustomAbility objects,
 * validates them with Zod schemas, and integrates them into enemy stat blocks.
 *
 * T008-T012: Core service for custom ability parsing and integration
 */

import { z } from 'zod';
import {
  CustomAbility,
  CustomAbilitySchema,
  CustomAbilityParseError,
  ActionAbility,
  BonusActionAbility,
  ReactionAbility,
  TraitAbility,
  LegendaryActionAbility,
  Damage,
  SavingThrow,
  AbilityRange
} from '../models/CustomAbility.js';
import type { EnemyStatBlock, SpecialAbility } from '../models/EnemyStatBlock.js';

/**
 * Parse result containing successfully parsed abilities and any errors
 */
export interface ParseResult {
  /** Successfully parsed abilities */
  abilities: CustomAbility[];

  /** Parse errors for abilities that failed validation */
  errors: CustomAbilityParseError[];
}

/**
 * Natural language parsing patterns for ability components
 */
const PATTERNS = {
  // Range patterns: "30ft cone", "60 feet", "touch", "self", "120 ft"
  range: /(?:(\d+)\s*(?:ft|feet|foot)(?:\s+(cone|line|sphere|radius|cube))?|touch|self)/i,

  // DC patterns: "DC 15 Dex save", "DC 12 Constitution saving throw"
  savingThrow: /DC\s+(\d+)\s+(Str|Dex|Con|Int|Wis|Cha|Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)\s+sav(?:e|ing throw)?/i,

  // Damage patterns: "6d6 fire damage", "2d8+3 slashing"
  damage: /(\d+)d(\d+)(?:\+(\d+))?\s+(\w+)(?:\s+damage)?/gi,

  // Attack bonus patterns: "+7 to hit", "+5"
  attackBonus: /\+(\d+)\s+to\s+hit/i,

  // Action type markers
  actionType: {
    bonusAction: /\b(?:bonus action)\b/i,
    reaction: /\b(?:reaction)\b/i,
    legendary: /\b(?:legendary action|legendary)\b/i,
    trait: /\b(?:passive|trait|innate)\b/i
  },

  // Recharge patterns: "recharge 5-6", "1/day"
  recharge: /recharge\s+(\d+)-(\d+)|(\d+)\/day/i
};

/**
 * Ability name abbreviation mappings
 */
const ABILITY_ABBREVIATIONS: Record<string, 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha'> = {
  'str': 'str',
  'strength': 'str',
  'dex': 'dex',
  'dexterity': 'dex',
  'con': 'con',
  'constitution': 'con',
  'int': 'int',
  'intelligence': 'int',
  'wis': 'wis',
  'wisdom': 'wis',
  'cha': 'cha',
  'charisma': 'cha'
};

/**
 * T009: Parse range from natural language
 */
function parseRange(input: string): { distance: number; type?: 'cone' | 'line' | 'sphere' | 'radius' | 'cube' } | 'touch' | 'self' | null {
  const match = input.match(PATTERNS.range);
  if (!match) return null;

  const rangeText = match[0].toLowerCase();
  if (rangeText === 'touch') return 'touch';
  if (rangeText === 'self') return 'self';

  const distance = parseInt(match[1], 10);
  const type = match[2]?.toLowerCase() as 'cone' | 'line' | 'sphere' | 'radius' | 'cube' | undefined;

  return type ? { distance, type } : { distance };
}

/**
 * T009: Parse DC from natural language
 */
function parseSavingThrow(input: string): SavingThrow | null {
  const match = input.match(PATTERNS.savingThrow);
  if (!match) return null;

  const dc = parseInt(match[1], 10);
  const abilityRaw = match[2].toLowerCase();
  const ability = ABILITY_ABBREVIATIONS[abilityRaw];

  if (!ability) return null;

  return { dc, ability };
}

/**
 * T009: Parse damage from natural language (supports multiple damage types)
 */
function parseDamage(input: string): Damage[] {
  const damages: Damage[] = [];
  let match: RegExpExecArray | null;

  // Reset regex state
  PATTERNS.damage.lastIndex = 0;

  while ((match = PATTERNS.damage.exec(input)) !== null) {
    const diceCount = parseInt(match[1], 10);
    const diceSize = parseInt(match[2], 10);
    const bonus = match[3] ? parseInt(match[3], 10) : undefined;
    const damageType = match[4].toLowerCase();

    damages.push({
      dice: `${diceCount}d${diceSize}`,
      bonus,
      type: damageType as any
    });
  }

  return damages;
}

/**
 * T009: Parse attack bonus from natural language
 */
function parseAttackBonus(input: string): number | null {
  const match = input.match(PATTERNS.attackBonus);
  if (!match) return null;

  return parseInt(match[1], 10);
}

/**
 * T009: Determine action type from input text
 */
function determineActionType(input: string): 'action' | 'bonus_action' | 'reaction' | 'trait' | 'legendary_action' {
  if (PATTERNS.actionType.bonusAction.test(input)) return 'bonus_action';
  if (PATTERNS.actionType.reaction.test(input)) return 'reaction';
  if (PATTERNS.actionType.legendary.test(input)) return 'legendary_action';
  if (PATTERNS.actionType.trait.test(input)) return 'trait';
  return 'action'; // Default to action
}

/**
 * T009: Parse recharge pattern
 */
function parseRecharge(input: string): string | undefined {
  const match = input.match(PATTERNS.recharge);
  if (!match) return undefined;

  if (match[1] && match[2]) {
    return `${match[1]}-${match[2]}`;
  }
  if (match[3]) {
    return `${match[3]}/day`;
  }

  return undefined;
}

/**
 * T008-T009: Parse custom abilities from natural language input
 *
 * Examples:
 * - "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage"
 * - "multiattack, make two claw attacks, +7 to hit, 2d6+4 slashing damage each"
 * - "shield (reaction), +5 AC until start of next turn when hit by attack"
 *
 * @param input - Natural language ability description (comma-separated for multiple abilities)
 * @returns ParseResult with successfully parsed abilities and any errors
 */
export function parseCustomAbilities(input: string): ParseResult {
  const result: ParseResult = {
    abilities: [],
    errors: []
  };

  if (!input || input.trim() === '') {
    return result;
  }

  // Split by semicolon for multiple abilities
  const abilityStrings = input.split(';').map(s => s.trim()).filter(s => s.length > 0);

  for (const abilityString of abilityStrings) {
    try {
      const ability = parseSingleAbility(abilityString);

      // T010: Validate with Zod schema
      const validated = CustomAbilitySchema.parse(ability);
      result.abilities.push(validated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        result.errors.push(new CustomAbilityParseError(
          abilityString,
          `Validation failed: ${error.errors.map(e => e.message).join(', ')}`,
          'Check that all required fields are present and correctly formatted'
        ));
      } else if (error instanceof CustomAbilityParseError) {
        result.errors.push(error);
      } else {
        result.errors.push(new CustomAbilityParseError(
          abilityString,
          'Unknown parsing error',
          'Verify the ability format matches expected patterns'
        ));
      }
    }
  }

  return result;
}

/**
 * T009: Parse a single ability from natural language
 */
function parseSingleAbility(input: string): CustomAbility {
  // Extract ability name (first part before comma or opening parenthesis)
  const nameMatch = input.match(/^([^,(]+)/);
  if (!nameMatch) {
    throw new CustomAbilityParseError(
      input,
      'Could not extract ability name',
      'Start with the ability name, e.g., "Fire Breath, ..."'
    );
  }

  const name = nameMatch[1].trim();
  const actionType = determineActionType(input);

  // Parse components
  const range = parseRange(input);
  const savingThrow = parseSavingThrow(input);
  const damage = parseDamage(input);
  const attackBonus = parseAttackBonus(input);
  const recharge = parseRecharge(input);

  // T012: Generate D&D 5E description from parsed components
  const description = generateAbilityDescription(name, {
    range,
    savingThrow,
    damage,
    attackBonus,
    recharge,
    originalInput: input
  });

  // Build ability object based on action type
  const baseAbility = {
    name,
    description,
    rawInput: input
  };

  switch (actionType) {
    case 'bonus_action':
      return {
        type: 'bonus_action',
        ...baseAbility
      } as BonusActionAbility;

    case 'reaction':
      return {
        type: 'reaction',
        ...baseAbility,
        trigger: extractReactionTrigger(input)
      } as ReactionAbility;

    case 'legendary_action':
      return {
        type: 'legendary_action',
        ...baseAbility,
        cost: extractLegendaryCost(input)
      } as LegendaryActionAbility;

    case 'trait':
      return {
        type: 'trait',
        ...baseAbility,
        alwaysActive: true
      } as TraitAbility;

    case 'action':
    default:
      // Convert range to AbilityRange format
      let abilityRange: AbilityRange | undefined = undefined;
      if (range) {
        if (range === 'touch') {
          abilityRange = { value: 0, unit: 'touch' };
        } else if (range === 'self') {
          abilityRange = { value: 0, unit: 'self' };
        } else if ('distance' in range) {
          abilityRange = {
            value: range.distance,
            unit: 'feet',
            ...(range.type && { shape: range.type as any })
          };
        }
      }

      return {
        type: 'action',
        ...baseAbility,
        ...(abilityRange && { range: abilityRange }),
        ...(savingThrow && { savingThrow }),
        ...(damage.length > 0 && { damage: damage[0] }), // Take first damage only
        ...(attackBonus && { attackBonus })
      } as ActionAbility;
  }
}

/**
 * T012: Generate D&D 5E formatted description from parsed components
 */
function generateAbilityDescription(
  name: string,
  components: {
    range?: ReturnType<typeof parseRange>;
    savingThrow?: SavingThrow | null;
    damage?: Damage[];
    attackBonus?: number | null;
    recharge?: string;
    originalInput: string;
  }
): string {
  const parts: string[] = [];

  // Add recharge if present
  if (components.recharge) {
    if (components.recharge.includes('/day')) {
      parts.push(`(${components.recharge})`);
    } else {
      parts.push(`(Recharge ${components.recharge})`);
    }
  }

  // Add range
  if (components.range) {
    if (components.range === 'touch' || components.range === 'self') {
      parts.push(`Range: ${components.range}`);
    } else if ('distance' in components.range) {
      const rangeDesc = components.range.type
        ? `${components.range.distance}-foot ${components.range.type}`
        : `${components.range.distance} feet`;
      parts.push(rangeDesc);
    }
  }

  // Add attack bonus
  if (components.attackBonus) {
    parts.push(`+${components.attackBonus} to hit`);
  }

  // Add saving throw
  if (components.savingThrow) {
    const abilityName = components.savingThrow.ability.toUpperCase();
    parts.push(`DC ${components.savingThrow.dc} ${abilityName} saving throw`);
  }

  // Add damage
  if (components.damage && components.damage.length > 0) {
    const damageDescriptions = components.damage.map(d => {
      const dice = d.bonus ? `${d.dice}+${d.bonus}` : d.dice;
      return `${dice} ${d.type} damage`;
    });

    if (damageDescriptions.length === 1) {
      parts.push(damageDescriptions[0]);
    } else {
      parts.push(damageDescriptions.join(' plus '));
    }
  }

  // If we have components, join them; otherwise use original input
  return parts.length > 0 ? parts.join('. ') + '.' : components.originalInput;
}

/**
 * Extract reaction trigger from input
 */
function extractReactionTrigger(input: string): string {
  // Look for text after "when" or "if"
  const triggerMatch = input.match(/\b(?:when|if)\s+(.+)$/i);
  return triggerMatch ? triggerMatch[1].trim() : 'when triggered';
}

/**
 * Extract legendary action cost from input
 */
function extractLegendaryCost(input: string): number {
  const costMatch = input.match(/\(costs?\s+(\d+)\s+actions?\)/i);
  return costMatch ? parseInt(costMatch[1], 10) : 1;
}

/**
 * T011: Apply custom abilities to stat block
 *
 * Merges parsed custom abilities into the appropriate sections of the stat block
 * (traits, actions, reactions, legendary actions)
 *
 * @param statBlock - The enemy stat block to modify
 * @param customAbilities - Parsed custom abilities to integrate
 * @returns Modified stat block with custom abilities integrated
 */
export function applyToStatBlock(
  statBlock: EnemyStatBlock,
  customAbilities: CustomAbility[]
): EnemyStatBlock {
  const modified = { ...statBlock };

  // Store original custom abilities for reference
  modified.customAbilities = customAbilities;

  for (const ability of customAbilities) {
    const specialAbility: SpecialAbility = {
      name: ability.name,
      description: ability.description,
      isCustom: true
    };

    switch (ability.type) {
      case 'action':
        modified.actions = [...(modified.actions || []), specialAbility];
        break;

      case 'bonus_action':
        // Bonus actions are treated as regular actions in stat blocks
        modified.actions = [...(modified.actions || []), specialAbility];
        break;

      case 'reaction':
        modified.reactions = [...(modified.reactions || []), specialAbility];
        break;

      case 'trait':
        modified.traits = [...(modified.traits || []), specialAbility];
        break;

      case 'legendary_action':
        if (!modified.legendaryActions) {
          modified.legendaryActions = {
            description: `${statBlock.name} can take 3 legendary actions, choosing from the options below. Only one legendary action can be used at a time and only at the end of another creature's turn. ${statBlock.name} regains spent legendary actions at the start of its turn.`,
            actions: []
          };
        }
        modified.legendaryActions.actions.push(specialAbility);
        break;
    }
  }

  return modified;
}
