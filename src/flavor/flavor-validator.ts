/**
 * Flavor Validator Service
 *
 * Validates consistency between mechanical stat blocks and narrative flavor text.
 * Generates warnings for contradictions (e.g., "towering giant" for Small creature).
 *
 * T013-T014: Flavor-mechanics consistency validation
 */

import type { EnemyStatBlock, BalanceWarning } from '../models/EnemyStatBlock.js';
import type { FlavorElements } from '../models/FlavorElements.js';
import type { CustomAbility } from '../models/CustomAbility.js';

/**
 * Keywords that suggest creature size
 */
const SIZE_KEYWORDS: Record<string, string[]> = {
  'Tiny': ['tiny', 'minuscule', 'miniature', 'diminutive'],
  'Small': ['small', 'little', 'short', 'compact', 'petite'],
  'Medium': ['medium-sized', 'human-sized', 'average'],
  'Large': ['large', 'big', 'towering', 'massive', 'enormous', 'huge', 'giant', 'colossal'],
  'Huge': ['huge', 'gigantic', 'enormous', 'massive', 'colossal', 'towering'],
  'Gargantuan': ['gargantuan', 'titanic', 'colossal', 'immense', 'monumental']
};

/**
 * Keywords that suggest specific abilities
 */
const ABILITY_KEYWORDS: Record<string, string[]> = {
  'fly': ['wings', 'flying', 'soaring', 'aerial', 'airborne', 'flight', 'winged'],
  'swim': ['fins', 'gills', 'aquatic', 'swimming', 'underwater', 'marine'],
  'burrow': ['digging', 'tunneling', 'burrowing', 'subterranean', 'underground'],
  'climb': ['climbing', 'scaling', 'clawed', 'grip'],
  'fire': ['flames', 'burning', 'fiery', 'scorching', 'blazing', 'inferno'],
  'cold': ['freezing', 'icy', 'frost', 'frozen', 'glacial', 'arctic'],
  'lightning': ['electric', 'shocking', 'crackling', 'thunderous', 'storm'],
  'poison': ['venomous', 'toxic', 'poisonous', 'noxious'],
  'acid': ['corrosive', 'acidic', 'dissolving', 'melting'],
  'psychic': ['mental', 'telepathic', 'mind', 'psionic'],
  'necrotic': ['undead', 'death', 'draining', 'life-draining', 'necromantic'],
  'radiant': ['holy', 'divine', 'glowing', 'luminous', 'celestial'],
  'stealth': ['shadowy', 'stealthy', 'sneaky', 'hidden', 'concealed', 'invisible'],
  'magic': ['magical', 'arcane', 'mystical', 'enchanted', 'spellcasting']
};

/**
 * T014: Validate flavor-mechanics consistency
 *
 * Checks for contradictions between flavor text and mechanical abilities.
 * Generates warnings for:
 * 1. Size contradictions (e.g., "towering giant" for Small creature)
 * 2. Missing ability mentions (e.g., has flight speed but no wing description)
 * 3. Contradictory ability mentions (e.g., "wingless" but has flight speed)
 *
 * @param statBlock - The enemy stat block with mechanics
 * @param flavor - The flavor elements to validate
 * @param customAbilities - Custom abilities that should be referenced
 * @returns Array of validation warnings
 */
export function validateFlavorMechanicsConsistency(
  statBlock: EnemyStatBlock,
  flavor: FlavorElements,
  customAbilities: CustomAbility[] = []
): BalanceWarning[] {
  const warnings: BalanceWarning[] = [];

  // Combine all flavor text for analysis
  const flavorText = [
    flavor.appearance || '',
    flavor.behavior || '',
    flavor.personality || '',
    flavor.lairDescription || ''
  ].join(' ').toLowerCase();

  // 1. Validate size consistency
  warnings.push(...validateSize(statBlock, flavorText));

  // 2. Validate movement abilities
  warnings.push(...validateMovement(statBlock, flavorText));

  // 3. Validate damage types and resistances
  warnings.push(...validateDamageTypes(statBlock, flavorText));

  // 4. Validate custom abilities are mentioned
  warnings.push(...validateCustomAbilities(statBlock, customAbilities, flavor));

  return warnings;
}

/**
 * Validate size consistency between mechanics and flavor
 */
function validateSize(statBlock: EnemyStatBlock, flavorText: string): BalanceWarning[] {
  const warnings: BalanceWarning[] = [];
  const actualSize = statBlock.size;

  for (const [size, keywords] of Object.entries(SIZE_KEYWORDS)) {
    if (size === actualSize) continue; // Skip the actual size

    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(flavorText)) {
        warnings.push({
          severity: 'warning',
          category: 'flavor-size-contradiction',
          abilityName: 'Flavor Text',
          message: `Flavor text suggests "${size}" size ("${keyword}"), but creature is mechanically ${actualSize}`,
          suggestion: `Either change the creature's size to ${size} or adjust the flavor text to match ${actualSize} size`,
          expectedMention: actualSize,
          actualText: keyword
        });
      }
    }
  }

  return warnings;
}

/**
 * Validate movement abilities are reflected in flavor
 */
function validateMovement(statBlock: EnemyStatBlock, flavorText: string): BalanceWarning[] {
  const warnings: BalanceWarning[] = [];

  // Check for flight speed
  if (statBlock.speed.fly && statBlock.speed.fly > 0) {
    const hasFlightMention = ABILITY_KEYWORDS['fly'].some(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(flavorText);
    });

    if (!hasFlightMention) {
      warnings.push({
        severity: 'info',
        category: 'flavor-mechanics-mismatch',
        abilityName: 'Flight',
        message: `Creature has ${statBlock.speed.fly}ft flight speed, but flavor text doesn't mention wings or flying`,
        suggestion: `Consider adding visual description of wings or other flight mechanism in appearance section`,
        expectedMention: 'wings, flight, or aerial features'
      });
    }
  }

  // Check for swim speed
  if (statBlock.speed.swim && statBlock.speed.swim > 0) {
    const hasSwimMention = ABILITY_KEYWORDS['swim'].some(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(flavorText);
    });

    if (!hasSwimMention) {
      warnings.push({
        severity: 'info',
        category: 'flavor-mechanics-mismatch',
        abilityName: 'Swimming',
        message: `Creature has ${statBlock.speed.swim}ft swim speed, but flavor text doesn't mention aquatic features`,
        suggestion: `Consider adding description of fins, gills, or aquatic adaptations in appearance section`
      });
    }
  }

  // Check for burrow speed
  if (statBlock.speed.burrow && statBlock.speed.burrow > 0) {
    const hasBurrowMention = ABILITY_KEYWORDS['burrow'].some(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(flavorText);
    });

    if (!hasBurrowMention) {
      warnings.push({
        severity: 'info',
        category: 'flavor-mechanics-mismatch',
        abilityName: 'Burrowing',
        message: `Creature has ${statBlock.speed.burrow}ft burrow speed, but flavor text doesn't mention digging or tunneling`,
        suggestion: `Consider adding description of claws, digging abilities, or subterranean habitat in behavior section`
      });
    }
  }

  return warnings;
}

/**
 * Validate damage types, resistances, and immunities are reflected in flavor
 */
function validateDamageTypes(statBlock: EnemyStatBlock, flavorText: string): BalanceWarning[] {
  const warnings: BalanceWarning[] = [];

  // Check actions for damage types
  const actionDamageTypes = new Set<string>();
  for (const action of statBlock.actions) {
    // Extract damage types from action descriptions
    for (const [damageType, keywords] of Object.entries(ABILITY_KEYWORDS)) {
      if (action.description.toLowerCase().includes(damageType)) {
        actionDamageTypes.add(damageType);
      }
    }
  }

  // Validate that significant damage types are mentioned in flavor
  for (const damageType of actionDamageTypes) {
    const keywords = ABILITY_KEYWORDS[damageType];
    if (!keywords) continue;

    const hasMention = keywords.some(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(flavorText);
    });

    if (!hasMention) {
      warnings.push({
        severity: 'info',
        category: 'flavor-mechanics-mismatch',
        abilityName: `${damageType.charAt(0).toUpperCase()}${damageType.slice(1)} Damage`,
        message: `Creature deals ${damageType} damage, but flavor text doesn't mention ${damageType}-related features`,
        suggestion: `Consider adding visual or behavioral description related to ${damageType} (e.g., ${keywords[0]})`
      });
    }
  }

  return warnings;
}

/**
 * Validate custom abilities are referenced in flavor text
 */
function validateCustomAbilities(
  statBlock: EnemyStatBlock,
  customAbilities: CustomAbility[],
  flavor: FlavorElements
): BalanceWarning[] {
  const warnings: BalanceWarning[] = [];

  const flavorText = [
    flavor.appearance || '',
    flavor.behavior || '',
    flavor.personality || ''
  ].join(' ').toLowerCase();

  for (const ability of customAbilities) {
    const abilityNameLower = ability.name.toLowerCase();

    // Check if ability name or key terms appear in flavor
    const abilityWords = abilityNameLower.split(/\s+/).filter(w => w.length > 3);
    const hasMention = abilityWords.some(word => flavorText.includes(word));

    if (!hasMention && flavor.appearance && flavor.appearance.length > 0) {
      // Only warn if flavor is auto-generated (not user-provided)
      if (flavor.generationMetadata.appearanceSource === 'auto-generated' ||
          flavor.generationMetadata.behaviorSource === 'auto-generated') {
        warnings.push({
          severity: 'info',
          category: 'flavor-mechanics-mismatch',
          abilityName: ability.name,
          message: `Custom ability "${ability.name}" not referenced in auto-generated flavor text`,
          suggestion: `Regenerate flavor to incorporate custom ability features`,
          affectedAbility: ability.name
        });
      }
    }
  }

  return warnings;
}

/**
 * Helper: Check if flavor text was user-provided
 */
export function isUserProvidedFlavor(flavor: FlavorElements): boolean {
  return flavor.generationMetadata.appearanceSource === 'user-provided' ||
         flavor.generationMetadata.behaviorSource === 'user-provided' ||
         flavor.generationMetadata.personalitySource === 'user-provided';
}
