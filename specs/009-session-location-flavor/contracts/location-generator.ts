/**
 * Location Generator Service Contract
 * Generates location overviews and encounter areas from session context
 */

import type { LocationOverview, EncounterArea, EnvironmentalFeature, SensoryDetail } from '../../../src/models/LocationOverview.js';
import type { SessionPhase, EncounterType } from '../../../src/models/Encounter.js';

/**
 * Theme context extracted from session prompt
 */
export interface ThemeContext {
  /** Original prompt text */
  theme: string;
  /** Detected location type */
  location?: string;
  /** Detected objective */
  objective?: string;
}

/**
 * Location generation configuration
 */
export interface LocationGeneratorConfig {
  /** Minimum environmental features to generate */
  minFeatures: number;
  /** Maximum environmental features to generate */
  maxFeatures: number;
  /** Minimum sensory details per area */
  minSensoryDetails: number;
}

/**
 * Default configuration
 */
export const DEFAULT_LOCATION_CONFIG: LocationGeneratorConfig = {
  minFeatures: 3,
  maxFeatures: 5,
  minSensoryDetails: 2,
};

/**
 * Generate overall location overview from theme context
 *
 * @param context - Theme context from prompt analysis
 * @param config - Generation configuration
 * @returns Complete location overview
 */
export function generateLocationOverview(
  context: ThemeContext,
  config?: Partial<LocationGeneratorConfig>
): LocationOverview;

/**
 * Generate encounter-specific area details
 *
 * @param locationOverview - Parent location context
 * @param encounterType - Type of encounter for area theming
 * @param phase - Session phase for intensity matching
 * @param sequence - Encounter sequence number for uniqueness
 * @returns Encounter area with sensory details
 */
export function generateEncounterArea(
  locationOverview: LocationOverview,
  encounterType: EncounterType,
  phase: SessionPhase,
  sequence: number
): EncounterArea;

/**
 * Generate environmental features for a location
 *
 * @param theme - Location theme/type
 * @param count - Number of features to generate
 * @returns Array of environmental features
 */
export function generateEnvironmentalFeatures(
  theme: string,
  count: number
): EnvironmentalFeature[];

/**
 * Generate sensory details for an area
 *
 * @param areaTheme - Area description/theme
 * @param dominantSense - Primary sense to emphasize
 * @param count - Number of details (minimum 2)
 * @returns Array of sensory details using different senses
 */
export function generateSensoryDetails(
  areaTheme: string,
  dominantSense: 'sight' | 'sound' | 'smell' | 'touch',
  count: number
): SensoryDetail[];

/**
 * Validate that area names are unique within a session
 *
 * @param areaNames - All area names in the session
 * @returns true if all names unique, false otherwise
 */
export function validateUniqueAreaNames(areaNames: string[]): boolean;
