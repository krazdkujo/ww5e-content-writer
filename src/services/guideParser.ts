/**
 * Guide Parser Service
 * Provides lookup tables and helper functions based on guides/session-design-guide.md
 * All values derived from Section 8: Quick Reference Tables
 */

import type { EncounterType } from '../models/Encounter.js';

// ============================================================================
// T008: TIMING_TABLE - Encounter timing estimates (Section 8)
// ============================================================================

/**
 * Timing estimates for encounter types in minutes
 * Maps to guides/session-design-guide.md Section 8 "Encounter Type Summary"
 */
export const TIMING_TABLE: Record<EncounterType, {
  quick: number;
  standard: number;
  extended: number;
}> = {
  'combat': { quick: 25, standard: 52, extended: 82 },
  'skill-challenge': { quick: 12, standard: 25, extended: 40 },
  'roleplay': { quick: 15, standard: 37, extended: 60 },
  'trap': { quick: 7, standard: 15, extended: 30 },
  'non-combat': { quick: 12, standard: 25, extended: 45 },
};

// ============================================================================
// T009: DC_TABLE - Difficulty Class by party level (Section 8)
// ============================================================================

/**
 * DC values by party level range
 * Maps to guides/session-design-guide.md Section 8 "DC Guidelines by Level"
 */
export const DC_TABLE: Record<string, {
  easy: number;
  medium: number;
  hard: number;
  veryHard: number;
}> = {
  '1-4': { easy: 10, medium: 13, hard: 15, veryHard: 18 },
  '5-10': { easy: 12, medium: 15, hard: 18, veryHard: 22 },
  '11-16': { easy: 15, medium: 18, hard: 22, veryHard: 25 },
  '17-20': { easy: 18, medium: 22, hard: 25, veryHard: 28 },
};

// ============================================================================
// T010: CR_TABLE - Challenge Rating calculations (Section 8)
// ============================================================================

/**
 * CR offset and XP budget by encounter difficulty
 * Maps to guides/session-design-guide.md Section 8 "CR Quick Reference"
 */
export const CR_TABLE: Record<string, {
  crOffset: number;
  xpPerPlayer: number;
}> = {
  'easy': { crOffset: -2, xpPerPlayer: 25 },
  'medium': { crOffset: 0, xpPerPlayer: 50 },
  'hard': { crOffset: 1, xpPerPlayer: 75 },
  'deadly': { crOffset: 3, xpPerPlayer: 100 },
};

// ============================================================================
// T011: TRAP_DAMAGE_TABLE - Trap damage by level (Section 8)
// ============================================================================

/**
 * Trap damage dice by party level range
 * Maps to guides/session-design-guide.md Section 8 "Trap Damage by Level"
 */
export const TRAP_DAMAGE_TABLE: Record<string, {
  setback: string;
  dangerous: string;
  deadly: string;
}> = {
  '1-4': { setback: '1d10', dangerous: '2d10', deadly: '4d10' },
  '5-10': { setback: '2d10', dangerous: '4d10', deadly: '10d10' },
  '11-16': { setback: '4d10', dangerous: '10d10', deadly: '18d10' },
  '17-20': { setback: '10d10', dangerous: '18d10', deadly: '24d10' },
};

// ============================================================================
// T012: PACING_TABLE - Session pacing by duration (Section 8)
// ============================================================================

/**
 * Encounter count and short rest expectations by session duration
 * Maps to guides/session-design-guide.md Section 8 "Pacing Cheat Sheet"
 */
export const PACING_TABLE: Record<number, {
  encounterRange: [number, number];
  shortRests: [number, number];
}> = {
  2: { encounterRange: [2, 3], shortRests: [0, 1] },
  3: { encounterRange: [3, 4], shortRests: [1, 1] },
  4: { encounterRange: [4, 5], shortRests: [1, 2] },
  5: { encounterRange: [5, 7], shortRests: [2, 2] },
};

// ============================================================================
// T013: getLevelRange() - Map party level to table key
// ============================================================================

/**
 * Maps a party level (1-20) to the appropriate table range key
 * @param level Party level (1-20)
 * @returns Table key like '1-4', '5-10', '11-16', or '17-20'
 */
export function getLevelRange(level: number): string {
  if (level >= 1 && level <= 4) return '1-4';
  if (level >= 5 && level <= 10) return '5-10';
  if (level >= 11 && level <= 16) return '11-16';
  if (level >= 17 && level <= 20) return '17-20';
  // Clamp to valid range
  if (level < 1) return '1-4';
  return '17-20';
}

// ============================================================================
// T014: getDCForLevel() - Get DC values for party level
// ============================================================================

/**
 * Gets DC values appropriate for a party level
 * @param level Party level (1-20)
 * @param difficulty DC difficulty: 'easy' | 'medium' | 'hard' | 'veryHard'
 * @returns The DC value
 */
export function getDCForLevel(
  level: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'veryHard' = 'medium'
): number {
  const range = getLevelRange(level);
  return DC_TABLE[range][difficulty];
}

// ============================================================================
// T015: getCRForLevel() - Calculate CR for party level and difficulty
// ============================================================================

/**
 * Calculates appropriate CR for a party based on level and desired difficulty
 * @param level Party level (1-20)
 * @param difficulty Encounter difficulty: 'easy' | 'medium' | 'hard' | 'deadly'
 * @returns The target CR (minimum 0)
 */
export function getCRForLevel(
  level: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'deadly' = 'medium'
): number {
  const offset = CR_TABLE[difficulty].crOffset;
  return Math.max(0, level + offset);
}

// ============================================================================
// T016: getTrapDamageForLevel() - Get trap damage dice for party level
// ============================================================================

/**
 * Gets trap damage dice appropriate for a party level
 * @param level Party level (1-20)
 * @param severity Trap severity: 'setback' | 'dangerous' | 'deadly'
 * @returns Damage dice string (e.g., '2d10')
 */
export function getTrapDamageForLevel(
  level: number,
  severity: 'setback' | 'dangerous' | 'deadly' = 'dangerous'
): string {
  const range = getLevelRange(level);
  return TRAP_DAMAGE_TABLE[range][severity];
}

// ============================================================================
// T017: getTimingForEncounter() - Get timing estimate for encounter type
// ============================================================================

/**
 * Gets timing estimate for an encounter type
 * @param type Encounter type
 * @param length Encounter length: 'quick' | 'standard' | 'extended'
 * @returns Duration in minutes
 */
export function getTimingForEncounter(
  type: EncounterType,
  length: 'quick' | 'standard' | 'extended' = 'standard'
): number {
  return TIMING_TABLE[type][length];
}

// ============================================================================
// T018: getPacingForDuration() - Get pacing guidelines for session duration
// ============================================================================

/**
 * Gets pacing guidelines for a session duration
 * @param durationHours Session duration in hours (1-8)
 * @returns Encounter range and short rest expectations
 */
export function getPacingForDuration(durationHours: number): {
  encounterRange: [number, number];
  shortRests: [number, number];
} {
  // Round to nearest hour and clamp to table range
  const hours = Math.round(Math.max(2, Math.min(5, durationHours)));

  // For durations between table entries, interpolate
  if (PACING_TABLE[hours]) {
    return PACING_TABLE[hours];
  }

  // For 6+ hours, scale from 5-hour baseline
  if (durationHours >= 6) {
    const scale = durationHours / 5;
    const base = PACING_TABLE[5];
    return {
      encounterRange: [
        Math.round(base.encounterRange[0] * scale),
        Math.round(base.encounterRange[1] * scale),
      ],
      shortRests: [2, Math.round(2 * scale)],
    };
  }

  // Default to 4-hour pacing
  return PACING_TABLE[4];
}

// ============================================================================
// Additional helper exports
// ============================================================================

/**
 * All valid encounter types
 */
export const ENCOUNTER_TYPES: EncounterType[] = [
  'combat',
  'skill-challenge',
  'roleplay',
  'trap',
  'non-combat',
];

/**
 * Resource cost by encounter type (typical)
 */
export const RESOURCE_COST_BY_TYPE: Record<EncounterType, 'none' | 'low' | 'medium' | 'high'> = {
  'combat': 'high',
  'skill-challenge': 'medium',
  'roleplay': 'low',
  'trap': 'medium',
  'non-combat': 'low',
};
