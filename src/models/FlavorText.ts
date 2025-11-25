/**
 * Flavor Text Models
 * DM-readable prose and transition descriptions
 * Feature: 009-session-location-flavor
 */

/**
 * Tone for flavor text delivery
 */
export type FlavorTone = 'mysterious' | 'tense' | 'welcoming' | 'ominous' | 'urgent' | 'calm';

/**
 * Read-aloud text for DM presentation
 */
export interface FlavorText {
  /** The prose text (2-4 sentences, second person) */
  text: string;

  /** Whether this contains combat setup */
  includesThreatPresence: boolean;

  /** Suggested delivery tone */
  tone: FlavorTone;
}

/**
 * Transition description between encounters
 */
export interface Transition {
  /** From encounter sequence number */
  fromSequence: number;

  /** To encounter sequence number */
  toSequence: number;

  /** Transition prose (1-2 sentences) */
  description: string;

  /** Approximate travel time in minutes (narrative, not mechanical) */
  travelMinutes?: number;

  /** Environmental change noted during travel */
  environmentalShift?: string;
}
