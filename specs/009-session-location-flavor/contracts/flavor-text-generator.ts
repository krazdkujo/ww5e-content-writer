/**
 * Flavor Text Generator Service Contract
 * Generates read-aloud text and transitions for DM presentation
 */

import type { FlavorText, Transition } from '../../../src/models/FlavorText.js';
import type { EncounterArea } from '../../../src/models/LocationOverview.js';
import type { EncounterType, SessionPhase, IntensityLevel } from '../../../src/models/Encounter.js';

/**
 * Flavor text generation context
 */
export interface FlavorTextContext {
  /** Encounter area for setting details */
  area: EncounterArea;
  /** Type of encounter */
  encounterType: EncounterType;
  /** Session phase for tone */
  phase: SessionPhase;
  /** Intensity level */
  intensity: IntensityLevel;
  /** Whether combat enemies are present */
  hasEnemies: boolean;
}

/**
 * Transition generation context
 */
export interface TransitionContext {
  /** Current encounter area */
  fromArea: EncounterArea;
  /** Next encounter area */
  toArea: EncounterArea;
  /** Sequence number of source encounter */
  fromSequence: number;
  /** Type of next encounter (for foreshadowing) */
  nextEncounterType: EncounterType;
}

/**
 * Flavor text configuration
 */
export interface FlavorTextConfig {
  /** Minimum text length in characters */
  minLength: number;
  /** Maximum text length in characters */
  maxLength: number;
  /** Minimum sentence count */
  minSentences: number;
  /** Maximum sentence count */
  maxSentences: number;
}

/**
 * Default configuration
 */
export const DEFAULT_FLAVOR_CONFIG: FlavorTextConfig = {
  minLength: 50,
  maxLength: 400,
  minSentences: 2,
  maxSentences: 4,
};

/**
 * Generate read-aloud flavor text for an encounter
 *
 * @param context - Generation context with area and encounter details
 * @param config - Optional configuration overrides
 * @returns Flavor text object with prose and metadata
 */
export function generateFlavorText(
  context: FlavorTextContext,
  config?: Partial<FlavorTextConfig>
): FlavorText;

/**
 * Generate transition description between encounters
 *
 * @param context - Transition context with area details
 * @returns Transition object with connective prose
 */
export function generateTransition(context: TransitionContext): Transition;

/**
 * Determine appropriate tone based on encounter context
 *
 * @param encounterType - Type of encounter
 * @param phase - Session phase
 * @param intensity - Intensity level
 * @returns Suggested tone for flavor text
 */
export function determineTone(
  encounterType: EncounterType,
  phase: SessionPhase,
  intensity: IntensityLevel
): FlavorText['tone'];

/**
 * Validate flavor text meets requirements
 *
 * @param text - The flavor text string
 * @returns Validation result with any issues
 */
export function validateFlavorText(text: string): {
  valid: boolean;
  issues: string[];
};

/**
 * Check if text is written in second person
 *
 * @param text - Text to check
 * @returns true if second person, false otherwise
 */
export function isSecondPerson(text: string): boolean;
