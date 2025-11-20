// T031-T034: Balance validator with warning rules for custom abilities

import type { BalanceWarning, WarningRule } from '../models/BalanceWarning.js';
import type { CustomAbility } from '../models/EnemyTemplate.js';

// T032: Instant kill detection
const instantKillRule: WarningRule = {
  id: 'instant-kill',
  check: (ability, cr) => {
    const description = ability.description.toLowerCase();
    const instantKillPatterns = [
      'dies immediately',
      'reduced to 0 hit points',
      'instant death',
      'save or die',
      'instantly slain',
      'disintegrate',
      'power word kill',
    ];

    return instantKillPatterns.some(pattern => description.includes(pattern));
  },
  generateWarning: (ability, cr) => ({
    severity: 'critical',
    category: 'overpowered',
    abilityName: ability.name,
    message: `${ability.name} may include instant-kill mechanics which are typically reserved for CR 15+ creatures or require multiple failed saves.`,
    suggestion: 'Consider requiring multiple failed saves, adding HP thresholds, or replacing with massive damage instead of instant death.',
    ruleViolated: 'instant-kill',
  }),
};

// T033: Teleport range validation
const teleportRangeRule: WarningRule = {
  id: 'teleport-range',
  check: (ability, cr) => {
    const description = ability.description.toLowerCase();
    if (!description.includes('teleport')) {
      return false;
    }

    // Extract distance (e.g., "120 feet", "1 mile")
    const distanceMatch = description.match(/(\d+)\s*(feet|ft|miles?|mi)/i);
    if (!distanceMatch) {
      return false; // No distance specified, let it pass
    }

    const distance = parseInt(distanceMatch[1]);
    const unit = distanceMatch[2].toLowerCase();

    // Convert to feet
    const distanceInFeet = unit.startsWith('mile') || unit === 'mi' ? distance * 5280 : distance;

    // CR-based teleport ranges (DMG guidelines)
    const maxRangeByCR: Record<number, number> = {
      0: 0, 1: 0, 2: 0, 3: 30, 4: 30, 5: 60, 6: 60, 7: 60, 8: 60,
      9: 60, 10: 120, 11: 120, 12: 120, 13: 500, 14: 500, 15: 500,
      16: 500, 17: 1000, 18: 1000, 19: 1000, 20: 1000,
    };

    const maxRange = maxRangeByCR[Math.min(20, Math.round(cr))] || 60;
    return distanceInFeet > maxRange;
  },
  generateWarning: (ability, cr) => {
    const distanceMatch = ability.description.match(/(\d+)\s*(feet|ft|miles?|mi)/i);
    const distance = distanceMatch ? `${distanceMatch[1]} ${distanceMatch[2]}` : 'unlimited';

    return {
      severity: 'warning',
      category: 'utility',
      abilityName: ability.name,
      message: `${ability.name} has teleportation range of ${distance}, which may be too high for CR ${cr}.`,
      suggestion: `Consider limiting teleport range to 30-60 feet for CR ${cr}, or add restrictions like line-of-sight or familiar location requirements.`,
      ruleViolated: 'teleport-range',
    };
  },
};

// T034: Unlimited use ability detection
const unlimitedUseRule: WarningRule = {
  id: 'unlimited-use',
  check: (ability, cr) => {
    const description = ability.description.toLowerCase();

    // Check for powerful effects without recharge/limit
    const powerfulEffects = [
      'stunned',
      'paralyzed',
      'petrified',
      'unconscious',
      'all creatures within',
      'area of effect',
    ];

    const hasPowerfulEffect = powerfulEffects.some(effect => description.includes(effect));
    if (!hasPowerfulEffect) {
      return false;
    }

    // Check if there's a recharge or limit
    const hasLimit = description.includes('recharge') ||
                     description.includes('1/day') ||
                     description.includes('once per') ||
                     description.includes('limited use') ||
                     description.includes('expended');

    return !hasLimit && hasPowerfulEffect;
  },
  generateWarning: (ability, cr) => ({
    severity: 'warning',
    category: 'overpowered',
    abilityName: ability.name,
    message: `${ability.name} appears to have powerful crowd control or area effects without usage limits.`,
    suggestion: 'Consider adding "Recharge 5-6", "1/Day", or "after a short/long rest" to balance the ability.',
    ruleViolated: 'unlimited-use',
  }),
};

// Excessive damage rule
const excessiveDamageRule: WarningRule = {
  id: 'excessive-damage',
  check: (ability, cr) => {
    const description = ability.description;

    // Extract damage dice (e.g., "8d6", "12d10")
    const damageMatch = description.match(/(\d+)d(\d+)/g);
    if (!damageMatch) {
      return false;
    }

    let totalAverageDamage = 0;
    for (const dice of damageMatch) {
      const [numDice, dieSize] = dice.split('d').map(Number);
      const avgPerDie = (dieSize + 1) / 2;
      totalAverageDamage += numDice * avgPerDie;
    }

    // Expected damage per round by CR (from DMG)
    const maxDamageByCR: Record<number, number> = {
      0: 3, 1: 20, 2: 25, 3: 30, 4: 35, 5: 40, 6: 45, 7: 50, 8: 55,
      9: 60, 10: 65, 11: 70, 12: 75, 13: 80, 14: 85, 15: 90, 16: 95,
      17: 100, 18: 105, 19: 110, 20: 120,
    };

    const maxDamage = maxDamageByCR[Math.min(20, Math.round(cr))] || 40;

    // Single ability should not exceed 1.5x the target damage per round
    return totalAverageDamage > maxDamage * 1.5;
  },
  generateWarning: (ability, cr) => ({
    severity: 'warning',
    category: 'damage',
    abilityName: ability.name,
    message: `${ability.name} may deal excessive damage for CR ${cr}.`,
    suggestion: 'Consider reducing damage dice, splitting damage across multiple attacks, or adding saving throws for half damage.',
    ruleViolated: 'excessive-damage',
  }),
};

const allRules: WarningRule[] = [
  instantKillRule,
  teleportRangeRule,
  unlimitedUseRule,
  excessiveDamageRule,
];

export function validateCustomAbility(
  ability: CustomAbility,
  cr: number
): BalanceWarning[] {
  const warnings: BalanceWarning[] = [];

  for (const rule of allRules) {
    if (rule.check(ability, cr)) {
      warnings.push(rule.generateWarning(ability, cr));
    }
  }

  return warnings;
}

export function validateAllCustomAbilities(
  abilities: CustomAbility[],
  cr: number
): BalanceWarning[] {
  const allWarnings: BalanceWarning[] = [];

  for (const ability of abilities) {
    const warnings = validateCustomAbility(ability, cr);
    allWarnings.push(...warnings);
  }

  return allWarnings;
}
