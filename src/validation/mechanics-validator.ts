/**
 * Mechanical Correctness Validator
 *
 * Validates D&D game mechanics: CR calculations, ability modifiers, proficiency bonuses.
 * Ensures stat blocks follow D&D 5E rules correctly.
 */

import type { MonsterMechanics } from '../flavor/mechanics-extractor.js';

/**
 * Mechanical validation result
 */
export interface MechanicalValidationResult {
  valid: boolean;
  errors: MechanicalError[];
  warnings: string[];
}

/**
 * Mechanical error with location and details
 */
export interface MechanicalError {
  field: string;
  expected: any;
  actual: any;
  message: string;
  severity: 'error' | 'warning';
}

/**
 * Validate monster mechanics comprehensively
 */
export function validateMonsterMechanics(mechanics: MonsterMechanics): MechanicalValidationResult {
  const errors: MechanicalError[] = [];
  const warnings: string[] = [];

  // Validate ability modifiers
  validateAbilityModifiers(mechanics, errors);

  // Validate proficiency bonus for CR
  validateProficiencyBonus(mechanics, errors);

  // Validate CR is in valid range
  validateChallengeRating(mechanics, errors);

  // Validate AC is reasonable
  validateArmorClass(mechanics, errors, warnings);

  // Validate HP formula matches average
  validateHitPoints(mechanics, errors, warnings);

  // Validate attack bonuses
  validateAttackBonuses(mechanics, errors, warnings);

  // Validate save DCs
  validateSaveDCs(mechanics, errors, warnings);

  return {
    valid: errors.filter(e => e.severity === 'error').length === 0,
    errors,
    warnings
  };
}

/**
 * Validate ability modifiers match scores
 */
function validateAbilityModifiers(mechanics: MonsterMechanics, errors: MechanicalError[]): void {
  const abilities: Array<keyof typeof mechanics.abilityScores> = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

  for (const ability of abilities) {
    const score = mechanics.abilityScores[ability];
    const modifier = mechanics.abilityModifiers[ability];
    const expectedModifier = Math.floor((score - 10) / 2);

    if (modifier !== expectedModifier) {
      errors.push({
        field: `abilityModifiers.${ability}`,
        expected: expectedModifier,
        actual: modifier,
        message: `${ability.toUpperCase()} modifier incorrect: score ${score} should give modifier ${expectedModifier}, found ${modifier}`,
        severity: 'error'
      });
    }
  }
}

/**
 * Validate proficiency bonus matches CR
 */
function validateProficiencyBonus(mechanics: MonsterMechanics, errors: MechanicalError[]): void {
  if (!mechanics.proficiencyBonus) return; // Optional field

  const cr = parseCRToNumber(mechanics.challengeRating);
  const expectedProficiency = calculateProficiencyBonus(cr);

  if (mechanics.proficiencyBonus !== expectedProficiency) {
    errors.push({
      field: 'proficiencyBonus',
      expected: expectedProficiency,
      actual: mechanics.proficiencyBonus,
      message: `Proficiency bonus incorrect for CR ${mechanics.challengeRating}: expected ${expectedProficiency}, found ${mechanics.proficiencyBonus}`,
      severity: 'error'
    });
  }
}

/**
 * Validate CR is in valid range
 */
function validateChallengeRating(mechanics: MonsterMechanics, errors: MechanicalError[]): void {
  const validCRs = [
    0, '1/8', '1/4', '1/2',
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    21, 22, 23, 24, 25, 26, 27, 28, 29, 30
  ];

  const cr = mechanics.challengeRating;

  if (!validCRs.includes(cr as any)) {
    errors.push({
      field: 'challengeRating',
      expected: 'Valid CR (0-30 or fraction)',
      actual: cr,
      message: `Invalid Challenge Rating: ${cr}. Must be 0-30 or a fraction (1/8, 1/4, 1/2)`,
      severity: 'error'
    });
  }
}

/**
 * Validate AC is reasonable for CR
 */
function validateArmorClass(mechanics: MonsterMechanics, errors: MechanicalError[], warnings: string[]): void {
  const cr = parseCRToNumber(mechanics.challengeRating);
  const ac = mechanics.armorClass[0]; // Primary AC

  // Expected AC by CR (rough guidelines from DMG)
  const expectedAC = 13 + Math.floor(cr / 3);
  const tolerance = 4; // Allow ±4 variance

  if (ac < expectedAC - tolerance) {
    warnings.push(`AC ${ac} is low for CR ${mechanics.challengeRating} (expected ~${expectedAC})`);
  } else if (ac > expectedAC + tolerance) {
    warnings.push(`AC ${ac} is high for CR ${mechanics.challengeRating} (expected ~${expectedAC})`);
  }
}

/**
 * Validate HP formula matches average
 */
function validateHitPoints(mechanics: MonsterMechanics, errors: MechanicalError[], warnings: string[]): void {
  if (!mechanics.hitPointsFormula) return;

  const formula = mechanics.hitPointsFormula;
  const average = mechanics.hitPoints;

  // Parse formula: e.g., "17d8 + 68"
  const match = formula.match(/(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/);
  if (!match) {
    warnings.push(`Could not parse HP formula: ${formula}`);
    return;
  }

  const [, numDice, dieSize, operator, modifier] = match;
  const dice = parseInt(numDice, 10);
  const die = parseInt(dieSize, 10);
  const mod = modifier ? parseInt(modifier, 10) : 0;

  // Calculate expected average
  const diceAverage = dice * ((die + 1) / 2);
  const expectedHP = operator === '-'
    ? Math.floor(diceAverage - mod)
    : Math.floor(diceAverage + mod);

  // Allow ±1 tolerance for rounding
  if (Math.abs(average - expectedHP) > 1) {
    errors.push({
      field: 'hitPoints',
      expected: expectedHP,
      actual: average,
      message: `HP average (${average}) doesn't match formula ${formula} (expected ${expectedHP})`,
      severity: 'error'
    });
  }
}

/**
 * Validate attack bonuses are reasonable
 */
function validateAttackBonuses(mechanics: MonsterMechanics, errors: MechanicalError[], warnings: string[]): void {
  if (!mechanics.actions) return;

  const cr = parseCRToNumber(mechanics.challengeRating);
  const proficiency = calculateProficiencyBonus(cr);

  for (const action of mechanics.actions) {
    if (!action.attackBonus) continue;

    // Expected attack bonus = ability modifier + proficiency
    // For monsters, usually STR or DEX
    const strMod = mechanics.abilityModifiers.str;
    const dexMod = mechanics.abilityModifiers.dex;
    const maxExpected = Math.max(strMod, dexMod) + proficiency;
    const minExpected = Math.min(strMod, dexMod) + proficiency;

    if (action.attackBonus < minExpected - 2 || action.attackBonus > maxExpected + 2) {
      warnings.push(`${action.name}: Attack bonus ${action.attackBonus} unusual for CR ${mechanics.challengeRating} (expected ${minExpected} to ${maxExpected})`);
    }
  }
}

/**
 * Validate save DCs are reasonable
 */
function validateSaveDCs(mechanics: MonsterMechanics, errors: MechanicalError[], warnings: string[]): void {
  if (!mechanics.actions) return;

  const cr = parseCRToNumber(mechanics.challengeRating);
  const proficiency = calculateProficiencyBonus(cr);

  for (const action of mechanics.actions) {
    if (!action.saveDC) continue;

    // Expected DC = 8 + ability modifier + proficiency
    // Usually based on spellcasting ability (INT, WIS, CHA)
    const intMod = mechanics.abilityModifiers.int;
    const wisMod = mechanics.abilityModifiers.wis;
    const chaMod = mechanics.abilityModifiers.cha;

    const maxExpected = 8 + Math.max(intMod, wisMod, chaMod) + proficiency;
    const minExpected = 8 + Math.min(intMod, wisMod, chaMod) + proficiency;

    if (action.saveDC < minExpected - 2 || action.saveDC > maxExpected + 2) {
      warnings.push(`${action.name}: Save DC ${action.saveDC} unusual for CR ${mechanics.challengeRating} (expected ${minExpected} to ${maxExpected})`);
    }
  }
}

/**
 * Calculate proficiency bonus by CR
 */
function calculateProficiencyBonus(cr: number): number {
  if (cr <= 4) return 2;
  if (cr <= 8) return 3;
  if (cr <= 12) return 4;
  if (cr <= 16) return 5;
  if (cr <= 20) return 6;
  if (cr <= 24) return 7;
  if (cr <= 28) return 8;
  return 9;
}

/**
 * Parse CR to number (handle fractions)
 */
function parseCRToNumber(cr: number | string): number {
  if (typeof cr === 'number') return cr;

  if (cr.includes('/')) {
    const [num, den] = cr.split('/').map(Number);
    return num / den;
  }

  return parseFloat(cr);
}

/**
 * Quick validation for ability scores only
 */
export function validateAbilityScoresOnly(mechanics: MonsterMechanics): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const abilities: Array<keyof typeof mechanics.abilityScores> = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

  for (const ability of abilities) {
    const score = mechanics.abilityScores[ability];
    const modifier = mechanics.abilityModifiers[ability];
    const expectedModifier = Math.floor((score - 10) / 2);

    if (modifier !== expectedModifier) {
      errors.push(`${ability.toUpperCase()}: score ${score} should give modifier ${expectedModifier}, found ${modifier}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
