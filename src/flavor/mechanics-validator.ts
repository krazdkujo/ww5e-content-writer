/**
 * Mechanical Preservation Validator
 *
 * Compares mechanical values before and after flavor application to ensure
 * no game mechanics were altered. Critical for maintaining D&D rule accuracy.
 */

import type { MonsterMechanics } from './mechanics-extractor.js';

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Validation error with location and details
 */
export interface ValidationError {
  field: string;
  expected: any;
  actual: any;
  message: string;
}

/**
 * Compare two sets of monster mechanics
 */
export function validateMechanicsPreserved(
  original: MonsterMechanics,
  flavored: MonsterMechanics
): ValidationResult {
  const errors: ValidationError[] = [];

  // Validate AC
  if (!arraysEqual(original.armorClass, flavored.armorClass)) {
    errors.push({
      field: 'armorClass',
      expected: original.armorClass,
      actual: flavored.armorClass,
      message: `Armor Class changed: expected ${original.armorClass}, got ${flavored.armorClass}`
    });
  }

  // Validate HP
  if (original.hitPoints !== flavored.hitPoints) {
    errors.push({
      field: 'hitPoints',
      expected: original.hitPoints,
      actual: flavored.hitPoints,
      message: `Hit Points changed: expected ${original.hitPoints}, got ${flavored.hitPoints}`
    });
  }

  if (original.hitPointsFormula !== flavored.hitPointsFormula) {
    errors.push({
      field: 'hitPointsFormula',
      expected: original.hitPointsFormula,
      actual: flavored.hitPointsFormula,
      message: `HP Formula changed: expected ${original.hitPointsFormula}, got ${flavored.hitPointsFormula}`
    });
  }

  // Validate speed
  if (!objectsEqual(original.speed, flavored.speed)) {
    errors.push({
      field: 'speed',
      expected: original.speed,
      actual: flavored.speed,
      message: `Speed changed: expected ${JSON.stringify(original.speed)}, got ${JSON.stringify(flavored.speed)}`
    });
  }

  // Validate ability scores
  const abilityKeys: (keyof MonsterMechanics['abilityScores'])[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  for (const ability of abilityKeys) {
    if (original.abilityScores[ability] !== flavored.abilityScores[ability]) {
      errors.push({
        field: `abilityScores.${ability}`,
        expected: original.abilityScores[ability],
        actual: flavored.abilityScores[ability],
        message: `${ability.toUpperCase()} score changed: expected ${original.abilityScores[ability]}, got ${flavored.abilityScores[ability]}`
      });
    }
  }

  // Validate ability modifiers
  for (const ability of abilityKeys) {
    if (original.abilityModifiers[ability] !== flavored.abilityModifiers[ability]) {
      errors.push({
        field: `abilityModifiers.${ability}`,
        expected: original.abilityModifiers[ability],
        actual: flavored.abilityModifiers[ability],
        message: `${ability.toUpperCase()} modifier changed: expected ${original.abilityModifiers[ability]}, got ${flavored.abilityModifiers[ability]}`
      });
    }
  }

  // Validate CR
  if (original.challengeRating !== flavored.challengeRating) {
    errors.push({
      field: 'challengeRating',
      expected: original.challengeRating,
      actual: flavored.challengeRating,
      message: `Challenge Rating changed: expected ${original.challengeRating}, got ${flavored.challengeRating}`
    });
  }

  // Validate skills
  if (!objectsEqual(original.skills, flavored.skills)) {
    errors.push({
      field: 'skills',
      expected: original.skills,
      actual: flavored.skills,
      message: `Skills changed: expected ${JSON.stringify(original.skills)}, got ${JSON.stringify(flavored.skills)}`
    });
  }

  // Validate resistances/immunities/vulnerabilities
  if (!arraysEqual(original.damageResistances, flavored.damageResistances)) {
    errors.push({
      field: 'damageResistances',
      expected: original.damageResistances,
      actual: flavored.damageResistances,
      message: 'Damage resistances changed'
    });
  }

  if (!arraysEqual(original.damageImmunities, flavored.damageImmunities)) {
    errors.push({
      field: 'damageImmunities',
      expected: original.damageImmunities,
      actual: flavored.damageImmunities,
      message: 'Damage immunities changed'
    });
  }

  if (!arraysEqual(original.damageVulnerabilities, flavored.damageVulnerabilities)) {
    errors.push({
      field: 'damageVulnerabilities',
      expected: original.damageVulnerabilities,
      actual: flavored.damageVulnerabilities,
      message: 'Damage vulnerabilities changed'
    });
  }

  if (!arraysEqual(original.conditionImmunities, flavored.conditionImmunities)) {
    errors.push({
      field: 'conditionImmunities',
      expected: original.conditionImmunities,
      actual: flavored.conditionImmunities,
      message: 'Condition immunities changed'
    });
  }

  // Validate actions (mechanical parts only)
  validateActions(original.actions, flavored.actions, 'actions', errors);
  validateActions(original.legendaryActions, flavored.legendaryActions, 'legendaryActions', errors);
  validateActions(original.reactions, flavored.reactions, 'reactions', errors);

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate actions haven't changed mechanically
 */
function validateActions(
  original: any[] | undefined,
  flavored: any[] | undefined,
  fieldName: string,
  errors: ValidationError[]
): void {
  if (!original && !flavored) return;

  if (!original || !flavored) {
    errors.push({
      field: fieldName,
      expected: original ? 'defined' : 'undefined',
      actual: flavored ? 'defined' : 'undefined',
      message: `${fieldName} presence changed`
    });
    return;
  }

  if (original.length !== flavored.length) {
    errors.push({
      field: `${fieldName}.length`,
      expected: original.length,
      actual: flavored.length,
      message: `Number of ${fieldName} changed: expected ${original.length}, got ${flavored.length}`
    });
    return;
  }

  for (let i = 0; i < original.length; i++) {
    const origAction = original[i];
    const flavAction = flavored[i];

    // Compare mechanical values only (not descriptions)
    if (origAction.name !== flavAction.name) {
      errors.push({
        field: `${fieldName}[${i}].name`,
        expected: origAction.name,
        actual: flavAction.name,
        message: `Action name changed: expected "${origAction.name}", got "${flavAction.name}"`
      });
    }

    if (origAction.attackBonus !== flavAction.attackBonus) {
      errors.push({
        field: `${fieldName}[${i}].attackBonus`,
        expected: origAction.attackBonus,
        actual: flavAction.attackBonus,
        message: `Attack bonus changed for "${origAction.name}"`
      });
    }

    if (origAction.damageFormula !== flavAction.damageFormula) {
      errors.push({
        field: `${fieldName}[${i}].damageFormula`,
        expected: origAction.damageFormula,
        actual: flavAction.damageFormula,
        message: `Damage formula changed for "${origAction.name}"`
      });
    }

    if (origAction.saveDC !== flavAction.saveDC) {
      errors.push({
        field: `${fieldName}[${i}].saveDC`,
        expected: origAction.saveDC,
        actual: flavAction.saveDC,
        message: `Save DC changed for "${origAction.name}"`
      });
    }

    if (origAction.range !== flavAction.range) {
      errors.push({
        field: `${fieldName}[${i}].range`,
        expected: origAction.range,
        actual: flavAction.range,
        message: `Range changed for "${origAction.name}"`
      });
    }

    // Validate all numerical values are preserved
    if (!arraysEqual(origAction.numericalValues, flavAction.numericalValues)) {
      errors.push({
        field: `${fieldName}[${i}].numericalValues`,
        expected: origAction.numericalValues,
        actual: flavAction.numericalValues,
        message: `Numerical values changed for "${origAction.name}"`
      });
    }
  }
}

/**
 * Check if two arrays are equal
 */
function arraysEqual(a: any[] | undefined, b: any[] | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return a === b;
  if (a.length !== b.length) return false;

  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }

  return true;
}

/**
 * Check if two objects are equal (shallow comparison)
 */
function objectsEqual(a: any | undefined, b: any | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return a === b;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (a[key] !== b[key]) return false;
  }

  return true;
}

/**
 * Validate ability modifiers are correctly calculated from scores
 */
export function validateAbilityModifiers(mechanics: MonsterMechanics): ValidationResult {
  const errors: ValidationError[] = [];

  const abilities: (keyof MonsterMechanics['abilityScores'])[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

  for (const ability of abilities) {
    const score = mechanics.abilityScores[ability];
    const modifier = mechanics.abilityModifiers[ability];
    const expectedModifier = Math.floor((score - 10) / 2);

    if (modifier !== expectedModifier) {
      errors.push({
        field: `abilityModifiers.${ability}`,
        expected: expectedModifier,
        actual: modifier,
        message: `${ability.toUpperCase()} modifier incorrect: score ${score} should give ${expectedModifier}, found ${modifier}`
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate Challenge Rating is within valid range
 */
export function validateChallengeRating(cr: number | string): ValidationResult {
  const errors: ValidationError[] = [];

  const validCRs = [
    0, '1/8', '1/4', '1/2',
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    21, 22, 23, 24, 25, 26, 27, 28, 29, 30
  ];

  if (!validCRs.includes(cr)) {
    errors.push({
      field: 'challengeRating',
      expected: 'valid CR (0-30 or fraction)',
      actual: cr,
      message: `Invalid Challenge Rating: ${cr}`
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
