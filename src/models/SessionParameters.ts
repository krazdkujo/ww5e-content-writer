/**
 * Focus type for encounter weighting
 * Determines which encounter types are prioritized
 */
export type FocusType = 'combat' | 'roleplay' | 'exploration' | 'balanced';

/**
 * User-configurable settings for session generation
 * Based on data-model.md SessionParameters interface
 */
export interface SessionParameters {
  /** User's natural language prompt describing session theme */
  prompt: string;

  /** Number of players in party (1-8, default: 4) */
  partySize: number;

  /** Average party level (1-20, default: 5) */
  partyLevel: number;

  /** Target session duration in hours (1-8, default: 4) */
  duration: number;

  /** Primary focus type for encounter weighting */
  focus: FocusType;

  /** Output file path (null = terminal output) */
  outputPath: string | null;
}

/**
 * Default values for session parameters
 * Based on spec.md FR-008
 */
export const DEFAULT_SESSION_PARAMETERS: Omit<SessionParameters, 'prompt'> = {
  partySize: 4,
  partyLevel: 5,
  duration: 4,
  focus: 'balanced',
  outputPath: null,
};
