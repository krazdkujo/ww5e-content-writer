/**
 * Encounter Builder Service
 * Constructs individual encounters with appropriate mechanics based on party level
 */

import type { Encounter, EncounterType, IntensityLevel, SessionPhase, ResourceCost } from '../models/Encounter.js';
import {
  getDCForLevel,
  getCRForLevel,
  getTrapDamageForLevel,
  getTimingForEncounter,
  RESOURCE_COST_BY_TYPE,
} from './guideParser.js';

// ============================================================================
// T022: encounterBuilder() - Construct single Encounter
// ============================================================================

/**
 * Build options for creating an encounter
 */
export interface BuildEncounterOptions {
  sequence: number;
  type: EncounterType;
  title: string;
  description: string;
  partyLevel: number;
  intensity: IntensityLevel;
  phase: SessionPhase;
  length?: 'quick' | 'standard' | 'extended';
  difficulty?: 'easy' | 'medium' | 'hard' | 'deadly' | 'veryHard';
}

/**
 * Build a single encounter with all appropriate mechanics
 */
export function buildEncounter(options: BuildEncounterOptions): Encounter {
  const {
    sequence,
    type,
    title,
    description,
    partyLevel,
    intensity,
    phase,
    length = 'standard',
    difficulty = 'medium',
  } = options;

  const durationMinutes = getTimingForEncounter(type, length);
  const resourceCost = RESOURCE_COST_BY_TYPE[type];

  const base: Encounter = {
    sequence,
    type,
    title,
    description,
    durationMinutes,
    intensity,
    phase,
    resourceCost,
  };

  // Add type-specific mechanics
  switch (type) {
    case 'combat':
      return buildCombatEncounter(base, partyLevel, difficulty as 'easy' | 'medium' | 'hard' | 'deadly');
    case 'skill-challenge':
      return buildSkillChallengeEncounter(base, partyLevel, difficulty as 'easy' | 'medium' | 'hard' | 'veryHard');
    case 'roleplay':
      return buildRoleplayEncounter(base, partyLevel, difficulty as 'easy' | 'medium' | 'hard' | 'veryHard');
    case 'trap':
      return buildTrapEncounter(base, partyLevel, difficulty as 'easy' | 'medium' | 'hard' | 'veryHard');
    case 'non-combat':
      return buildNonCombatEncounter(base, partyLevel, difficulty as 'easy' | 'medium' | 'hard' | 'veryHard');
    default:
      return base;
  }
}

// ============================================================================
// T023: buildCombatEncounter() - Combat with CR calculation
// ============================================================================

/**
 * Build a combat encounter with CR calculation
 */
export function buildCombatEncounter(
  base: Encounter,
  partyLevel: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'deadly' = 'medium'
): Encounter {
  const cr = getCRForLevel(partyLevel, difficulty);

  return {
    ...base,
    cr,
    resourceCost: 'high',
    dmNotes: `CR ${cr} encounter (${difficulty}). Consider multiple weaker enemies for better action economy.`,
  };
}

// ============================================================================
// T024: buildSkillChallengeEncounter() - Skill challenge with DC/successes
// ============================================================================

/**
 * Build a skill challenge encounter with DC and success requirements
 */
export function buildSkillChallengeEncounter(
  base: Encounter,
  partyLevel: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'veryHard' = 'medium'
): Encounter {
  const dc = getDCForLevel(partyLevel, difficulty);

  // Successes required based on difficulty
  const successesMap: Record<string, number> = {
    easy: 3,
    medium: 5,
    hard: 5,
    veryHard: 8,
  };

  return {
    ...base,
    dc,
    successesRequired: successesMap[difficulty],
    resourceCost: 'medium',
    dmNotes: `${successesMap[difficulty]} successes before 3 failures. DC ${dc} for primary skills, DC ${dc + 3} for creative alternatives.`,
  };
}

// ============================================================================
// T025: buildRoleplayEncounter() - Roleplay encounter
// ============================================================================

/**
 * Build a roleplay encounter with DC for social checks
 */
export function buildRoleplayEncounter(
  base: Encounter,
  partyLevel: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'veryHard' = 'medium'
): Encounter {
  const dc = getDCForLevel(partyLevel, difficulty);

  return {
    ...base,
    dc,
    resourceCost: 'low',
    dmNotes: `Social DC ${dc}. NPC has a goal, fear, and secret. Multiple approaches (persuasion, intimidation, deception) should be viable.`,
  };
}

// ============================================================================
// T026: buildTrapEncounter() - Trap with damage dice
// ============================================================================

/**
 * Build a trap encounter with detection/disarm DC and damage
 */
export function buildTrapEncounter(
  base: Encounter,
  partyLevel: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'veryHard' = 'medium'
): Encounter {
  const dc = getDCForLevel(partyLevel, difficulty);

  // Map difficulty to trap severity
  const severityMap: Record<string, 'setback' | 'dangerous' | 'deadly'> = {
    easy: 'setback',
    medium: 'dangerous',
    hard: 'dangerous',
    veryHard: 'deadly',
  };

  const trapDamage = getTrapDamageForLevel(partyLevel, severityMap[difficulty]);

  return {
    ...base,
    dc,
    trapDamage,
    resourceCost: 'medium',
    dmNotes: `Detection DC ${dc}, Disarm DC ${dc}. ${trapDamage} damage on trigger (save for half).`,
  };
}

// ============================================================================
// T027: buildNonCombatEncounter() - Non-combat (puzzle/exploration)
// ============================================================================

/**
 * Build a non-combat encounter (puzzle, exploration, discovery)
 */
export function buildNonCombatEncounter(
  base: Encounter,
  partyLevel: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'veryHard' = 'medium'
): Encounter {
  const dc = getDCForLevel(partyLevel, difficulty);

  return {
    ...base,
    dc,
    resourceCost: 'low',
    dmNotes: `Investigation/Perception DC ${dc}. Int check DC ${dc + 5} provides hints if stuck. Multiple valid solutions preferred.`,
  };
}

// ============================================================================
// Helper: Generate encounter title based on type and theme
// ============================================================================

/**
 * Theme keywords for encounter generation
 */
export interface ThemeContext {
  theme: string;
  location?: string;
  objective?: string;
}

/**
 * Generate a thematic title for an encounter
 */
export function generateEncounterTitle(
  type: EncounterType,
  phase: SessionPhase,
  context: ThemeContext
): string {
  const typePrefix: Record<EncounterType, string[]> = {
    'combat': ['Battle at', 'Ambush in', 'Defense of', 'Assault on'],
    'skill-challenge': ['Infiltrating', 'Escaping', 'Navigating', 'Breaching'],
    'roleplay': ['Meeting with', 'Negotiating at', 'Interrogation in', 'Alliance at'],
    'trap': ['The Trapped', 'Danger in', 'Hidden Peril of', 'The Guarded'],
    'non-combat': ['Exploring', 'Discovery in', 'Secrets of', 'The Mystery of'],
  };

  const phaseSuffix: Record<SessionPhase, string> = {
    'opening': '(Introduction)',
    'rising': '(Building Tension)',
    'climax': '(Climax)',
    'resolution': '(Aftermath)',
  };

  const prefixes = typePrefix[type];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const location = context.location || 'the Unknown';

  return `${prefix} ${location} ${phaseSuffix[phase]}`;
}
