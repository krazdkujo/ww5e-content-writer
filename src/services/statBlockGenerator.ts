// T021-T023: Stat block generator for basic enemy creation

import type { EnemyStatBlock, AbilityScores, SpecialAbility, MovementSpeeds } from '../models/EnemyStatBlock.js';
import type { PartyProfile } from '../models/PartyProfile.js';
import type { CRTables } from '../models/ChallengeRating.js';
import type { EnemyTemplate, CustomAbility } from '../models/EnemyTemplate.js';
import { loadCRTables, calculateTargetCR } from './crCalculator.js';
import { calculateAbilityModifier } from '../models/EnemyStatBlock.js';
import { resolveTheme, type ResolvedTheme } from './themeResolver.js';
import { validateAllCustomAbilities } from './balanceValidator.js';

interface GenerationOptions {
  party: PartyProfile;
  targetCR: number;
  template?: EnemyTemplate;
  // T040: Support direct custom ability integration
  customAbilities?: import('../models/CustomAbility.js').CustomAbility[];
}

// T022: Ability score calculation based on CR
export function generateAbilityScores(cr: number, role: 'balanced' | 'tank' | 'striker' = 'balanced'): AbilityScores {
  // Base scores increase with CR
  const baseScore = 10 + Math.floor(cr / 3);

  switch (role) {
    case 'tank':
      return {
        strength: baseScore + 2,
        dexterity: baseScore - 2,
        constitution: baseScore + 4,
        intelligence: baseScore - 4,
        wisdom: baseScore,
        charisma: baseScore - 2,
      };
    case 'striker':
      return {
        strength: baseScore + 4,
        dexterity: baseScore + 2,
        constitution: baseScore,
        intelligence: baseScore - 2,
        wisdom: baseScore,
        charisma: baseScore - 2,
      };
    default: // balanced
      return {
        strength: baseScore + 2,
        dexterity: baseScore,
        constitution: baseScore + 2,
        intelligence: baseScore - 2,
        wisdom: baseScore,
        charisma: baseScore - 2,
      };
  }
}

export function calculateHitPoints(cr: number, constitution: number): { hp: number; hitDice: string } {
  const conMod = calculateAbilityModifier(constitution);

  // Target HP based on CR (from DMG tables)
  // Using midpoint of CR HP ranges
  const targetHPByCR: Record<number, number> = {
    0: 4, 1: 78, 2: 93, 3: 108, 4: 123, 5: 138, 6: 153, 7: 168, 8: 183,
    9: 198, 10: 213, 11: 228, 12: 243, 13: 258, 14: 273, 15: 288, 16: 303,
    17: 318, 18: 333, 19: 348, 20: 378, 21: 423, 22: 468, 23: 513, 24: 558,
    25: 603, 26: 648, 27: 693, 28: 738, 29: 783, 30: 828
  };

  const targetHP = targetHPByCR[Math.round(cr)] || 138;

  // Determine size and hit die based on CR
  let hitDie = 8; // Medium creature default
  if (cr >= 20) {
    hitDie = 12; // Huge creature
  } else if (cr >= 10) {
    hitDie = 10; // Large creature
  }

  // Calculate number of dice needed to reach target HP
  const avgPerDie = (hitDie + 1) / 2;
  const hpPerDie = avgPerDie + conMod;
  const numDice = Math.max(1, Math.round(targetHP / hpPerDie));

  const totalHPBonus = numDice * conMod;
  const hp = Math.floor(numDice * avgPerDie) + totalHPBonus;

  const bonusStr = totalHPBonus >= 0 ? `+ ${totalHPBonus}` : `- ${Math.abs(totalHPBonus)}`;
  const hitDice = `${numDice}d${hitDie} ${bonusStr}`;

  return { hp, hitDice };
}

export function calculateArmorClass(cr: number, dexterity: number): number {
  const dexMod = calculateAbilityModifier(dexterity);

  // Base AC from DMG CR tables
  const baseACByCR: Record<number, number> = {
    0: 13, 1: 13, 2: 13, 3: 13, 4: 14, 5: 15, 6: 15, 7: 15, 8: 16,
    9: 16, 10: 17, 11: 17, 12: 17, 13: 18, 14: 18, 15: 18, 16: 18,
    17: 19, 18: 19, 19: 19, 20: 19, 21: 19, 22: 19, 23: 19, 24: 19,
    25: 19, 26: 19, 27: 19, 28: 19, 29: 19, 30: 19
  };

  const baseAC = baseACByCR[Math.round(cr)] || 15;

  // Add small dex bonus if positive (most creatures use natural armor, not pure dex)
  const maxDexBonus = 1;
  const dexBonus = Math.min(maxDexBonus, Math.max(0, dexMod));

  return baseAC + dexBonus;
}

// T023: Action generation (Multiattack, basic attacks)
export function generateActions(
  cr: number,
  abilities: AbilityScores,
  proficiencyBonus: number,
  theme?: ResolvedTheme
): SpecialAbility[] {
  const actions: SpecialAbility[] = [];
  const strMod = calculateAbilityModifier(abilities.strength);
  const dexMod = calculateAbilityModifier(abilities.dexterity);

  // Determine primary attack stat
  const primaryMod = strMod > dexMod ? strMod : dexMod;
  const attackType = strMod > dexMod ? 'Melee' : 'Melee or Ranged';
  const attackBonus = primaryMod + proficiencyBonus;

  // Target damage per round from DMG tables (midpoint of ranges)
  const targetDamageByCR: Record<number, number> = {
    0: 1, 1: 12, 2: 18, 3: 24, 4: 30, 5: 36, 6: 42, 7: 48, 8: 54,
    9: 60, 10: 66, 11: 72, 12: 78, 13: 84, 14: 90, 15: 96, 16: 102,
    17: 108, 18: 114, 19: 120, 20: 132, 21: 150, 22: 168, 23: 186, 24: 204,
    25: 222, 26: 240, 27: 258, 28: 276, 29: 294, 30: 312
  };

  const targetDamage = targetDamageByCR[Math.round(cr)] || 36;

  // Multiattack for CR 3+
  const numAttacks = cr >= 10 ? 3 : cr >= 3 ? 2 : 1;

  if (cr >= 3) {
    actions.push({
      name: 'Multiattack',
      description: `The creature makes ${numAttacks} attacks.`,
      isCustom: false,
    });
  }

  // Calculate damage per attack
  const damagePerAttack = Math.round(targetDamage / numAttacks);

  // Select appropriate damage dice to reach target
  let damageDice: string;
  let numDice: number;
  let dieSize: number;

  if (damagePerAttack <= 10) {
    dieSize = 6;
    numDice = Math.max(1, Math.round((damagePerAttack - primaryMod) / 3.5));
    damageDice = `${numDice}d6`;
  } else if (damagePerAttack <= 25) {
    dieSize = 8;
    numDice = Math.max(1, Math.round((damagePerAttack - primaryMod) / 4.5));
    damageDice = `${numDice}d8`;
  } else if (damagePerAttack <= 45) {
    dieSize = 10;
    numDice = Math.max(1, Math.round((damagePerAttack - primaryMod) / 5.5));
    damageDice = `${numDice}d10`;
  } else {
    dieSize = 12;
    numDice = Math.max(1, Math.round((damagePerAttack - primaryMod) / 6.5));
    damageDice = `${numDice}d12`;
  }

  const avgDiceRoll = Math.floor(numDice * ((dieSize + 1) / 2));
  const totalDamage = avgDiceRoll + primaryMod;

  // Determine damage type from theme
  const damageType = theme && theme.damageTypes.length > 0
    ? theme.damageTypes[0]
    : 'bludgeoning';

  // Basic attack
  actions.push({
    name: strMod > dexMod ? 'Strike' : 'Strike',
    description: `*${attackType} Weapon Attack:* +${attackBonus} to hit, reach 5 ft., one target. *Hit:* ${totalDamage} (${damageDice} + ${primaryMod}) ${damageType} damage.`,
    isCustom: false,
  });

  return actions;
}

export function generateTraits(cr: number): SpecialAbility[] {
  const traits: SpecialAbility[] = [];

  // Add basic trait based on CR
  if (cr >= 5) {
    traits.push({
      name: 'Keen Senses',
      description: 'The creature has advantage on Wisdom (Perception) checks that rely on sight, hearing, or smell.',
      isCustom: false,
    });
  }

  return traits;
}

// T021: Main stat block generator
export async function generateStatBlock(options: GenerationOptions): Promise<EnemyStatBlock> {
  const tables = await loadCRTables();
  const { targetCR, template } = options;

  // Resolve theme from template or settings
  const theme = await resolveTheme(template);

  // Find CR row for target
  const crRow = tables.crByLevel.find(r => r.cr === targetCR) || tables.crByLevel[0];

  // Generate ability scores based on combat role
  const abilityScores = generateAbilityScores(targetCR, theme.preferredCombatRole);

  // Calculate defensive stats
  const { hp, hitDice } = calculateHitPoints(targetCR, abilityScores.constitution);
  const armorClass = calculateArmorClass(targetCR, abilityScores.dexterity);

  // Generate base actions with theme
  const baseActions = generateActions(targetCR, abilityScores, crRow.proficiencyBonus, theme);

  // T030 + T040: Integrate custom abilities from template OR direct customAbilities parameter
  const customAbilities: SpecialAbility[] = [];
  const balanceWarnings = [];

  // Merge custom abilities from both template and direct parameter
  const allCustomAbilities = [
    ...(template?.customAbilities || []),
    ...(options.customAbilities || []),
  ] as any[];

  if (allCustomAbilities.length > 0) {
    // Validate custom abilities
    const warnings = validateAllCustomAbilities(allCustomAbilities as any, targetCR);
    balanceWarnings.push(...warnings);

    // Convert custom abilities to SpecialAbility format
    for (let i = 0; i < allCustomAbilities.length; i++) {
      const customAbility = allCustomAbilities[i];
      const abilityWarnings = warnings.filter(w => w.abilityName === customAbility.name);

      customAbilities.push({
        name: customAbility.name,
        description: customAbility.description,
        isCustom: true,
        warningIndex: abilityWarnings.length > 0 ? balanceWarnings.indexOf(abilityWarnings[0]) : undefined,
      });
    }
  }

  // Combine actions and traits
  const customActions = allCustomAbilities.length > 0
    ? customAbilities.filter((_, i) => {
        const ability = allCustomAbilities[i];
        return ability?.type === 'action' || ability?.type === 'bonus_action' || ability?.type === 'reaction' || ability?.type === 'legendary_action';
      })
    : [];
  const traits = generateTraits(targetCR);
  const customTraits = allCustomAbilities.length > 0
    ? customAbilities.filter((_, i) => allCustomAbilities[i]?.type === 'trait')
    : [];

  // Calculate speeds based on size/CR and template
  const speed: MovementSpeeds = {
    walk: template?.movementSpeed || (targetCR >= 10 ? 40 : 30),
  };

  if (template?.flySpeed) {
    speed.fly = template.flySpeed;
    speed.hover = template.hover;
  }

  // Get XP from tables
  const xp = tables.experiencePoints[targetCR as number] || 0;

  // Apply theme-based resistances
  const damageResistances: string[] = [];
  const damageImmunities: string[] = [];

  if (template?.damageResistances) {
    damageResistances.push(...template.damageResistances);
  }
  if (template?.damageImmunities) {
    damageImmunities.push(...template.damageImmunities);
  }

  const statBlock: EnemyStatBlock = {
    name: template?.name || `Generated Creature CR ${targetCR}`,
    size: template?.size || theme.size,
    type: template?.creatureType || theme.creatureType,
    alignment: template?.alignment || theme.alignment,
    armorClass,
    hitPoints: hp,
    hitDice,
    speed,
    abilityScores,
    senses: template?.senses || [`passive Perception ${10 + calculateAbilityModifier(abilityScores.wisdom)}`],
    languages: template?.languages || ['Common'],
    challengeRating: targetCR,
    experiencePoints: xp,
    traits: [...traits, ...customTraits],
    actions: [...baseActions, ...customActions],
    damageResistances: damageResistances.length > 0 ? damageResistances : undefined,
    damageImmunities: damageImmunities.length > 0 ? damageImmunities : undefined,
    source: template ? `Template: ${template.name || 'Custom'}, CR Tables: sources/5etools/rules/cr-tables.json` : 'Source: sources/5etools/rules/cr-tables.json',
    balanceWarnings,
  };

  return statBlock;
}
