/**
 * Location Overview Models
 * Top-level location description and encounter area details
 * Feature: 009-session-location-flavor
 */

/**
 * Sensory types for immersive descriptions
 */
export type SenseType = 'sight' | 'sound' | 'smell' | 'touch' | 'taste';

/**
 * Threat level of the environment
 */
export type ThreatLevel = 'safe' | 'uneasy' | 'dangerous' | 'deadly';

/**
 * A specific sensory detail for immersion
 */
export interface SensoryDetail {
  /** Which sense this detail engages */
  sense: SenseType;

  /** The detail itself */
  detail: string;
}

/**
 * A notable feature of the location environment
 */
export interface EnvironmentalFeature {
  /** Short name of the feature */
  name: string;

  /** Description including sensory details */
  description: string;

  /** Whether this feature has mechanical implications */
  hasMechanicalEffect: boolean;

  /** Optional mechanical note (e.g., "difficult terrain", "dim light") */
  mechanicalNote?: string;
}

/**
 * Overall location description for the session setting
 * Provides atmosphere, history, and environmental context
 */
export interface LocationOverview {
  /** Name of the overall location (e.g., "The Sunken Temple of Kael'thas") */
  name: string;

  /** Brief atmospheric description (1-2 sentences) */
  atmosphere: string;

  /** Optional historical context or lore hint */
  historyHint?: string;

  /** List of notable environmental features (3-5 items) */
  environmentalFeatures: EnvironmentalFeature[];

  /** General threat level of the environment */
  threatLevel: ThreatLevel;

  /** Dominant sensory theme (primary sense for descriptions) */
  dominantSense: Exclude<SenseType, 'taste'>;
}

/**
 * Location details for a specific encounter area
 */
export interface EncounterArea {
  /** Unique, memorable name for this area */
  name: string;

  /** Environmental description (2-3 sentences) */
  description: string;

  /** Sensory details array (at least 2) */
  sensoryDetails: SensoryDetail[];

  /** Notable objects or features in the area */
  notableFeatures: string[];
}
