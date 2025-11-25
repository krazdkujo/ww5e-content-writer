import type { EncounterArea } from './LocationOverview.js';
import type { FlavorText, Transition } from './FlavorText.js';
import type { NamedEntity } from './NamedEntity.js';

/**
 * Encounter types supported in D&D 5E sessions
 * Based on guides/session-design-guide.md Section 4
 */
export type EncounterType =
  | 'combat'
  | 'skill-challenge'
  | 'roleplay'
  | 'trap'
  | 'non-combat';

/**
 * Intensity levels for encounter pacing
 */
export type IntensityLevel = 'low' | 'medium' | 'high';

/**
 * Session phases following the intensity curve pattern
 * Based on guides/session-design-guide.md Section 6
 */
export type SessionPhase = 'opening' | 'rising' | 'climax' | 'resolution';

/**
 * Resource cost levels for encounter planning
 */
export type ResourceCost = 'none' | 'low' | 'medium' | 'high';

/**
 * Individual scene within a session
 * Based on data-model.md Encounter interface
 */
export interface Encounter {
  /** Sequential position in session (1-based) */
  sequence: number;

  /** Type of encounter */
  type: EncounterType;

  /** Descriptive title */
  title: string;

  /** Brief description for DM */
  description: string;

  /** Estimated duration in minutes */
  durationMinutes: number;

  /** Intensity level for pacing */
  intensity: IntensityLevel;

  /** Session phase this encounter belongs to */
  phase: SessionPhase;

  /** Expected resource cost */
  resourceCost: ResourceCost;

  /** Combat-specific: Challenge Rating(s) */
  cr?: number | number[];

  /** Skill challenge/trap-specific: Difficulty Class */
  dc?: number;

  /** Trap-specific: Damage dice */
  trapDamage?: string;

  /** Skill challenge-specific: Required successes */
  successesRequired?: number;

  /** Optional DM notes */
  dmNotes?: string;

  // ============================================================================
  // Feature 009: Location and Flavor Extensions
  // ============================================================================

  /** Specific area details for this encounter */
  area?: EncounterArea;

  /** Read-aloud flavor text */
  flavorText?: FlavorText;

  /** Named entities in this encounter */
  namedEntities?: NamedEntity[];

  /** Transition to next encounter (undefined for last encounter) */
  transitionToNext?: Transition;
}
