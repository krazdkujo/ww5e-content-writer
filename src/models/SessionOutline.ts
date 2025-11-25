import type { Encounter, EncounterType } from './Encounter.js';
import type { SessionParameters } from './SessionParameters.js';
import type { LocationOverview } from './LocationOverview.js';

/**
 * Representation of session pacing
 * Based on guides/session-design-guide.md Section 6 Intensity Curve
 */
export interface IntensityCurve {
  /** Opening phase duration in minutes */
  openingDuration: number;

  /** Rising action duration in minutes */
  risingDuration: number;

  /** Climax duration in minutes */
  climaxDuration: number;

  /** Resolution duration in minutes */
  resolutionDuration: number;

  /** Text description of intensity pattern */
  description: string;
}

/**
 * Resource tracking expectations for the session
 * Based on guides/session-design-guide.md Section 5 Resource Management
 */
export interface ResourceManagement {
  /** Suggested number of short rests */
  shortRests: number;

  /** Suggested short rest placement (after encounter N) */
  shortRestAfter: number[];

  /** Expected spell slot usage */
  expectedSpellSlotUsage: 'minimal' | 'moderate' | 'heavy';

  /** Expected hit point attrition */
  expectedHpAttrition: 'light' | 'moderate' | 'significant';

  /** Notes on resource pressure points */
  notes: string;
}

/**
 * DM guidance notes for session execution
 */
export interface DMNotes {
  /** Suggestions for adjusting pacing during play */
  pacingAdjustments: string;

  /** Alternative approaches players might take */
  alternativePaths: string;

  /** Backup encounters if session runs short */
  backupEncounters: string;
}

/**
 * Generation metadata for tracking
 */
export interface SessionMetadata {
  /** ISO timestamp of generation */
  generatedAt: string;

  /** Time taken to generate in milliseconds */
  generationTimeMs: number;

  /** Version of the session design guide used */
  guideVersion: string;
}

/**
 * The primary output containing complete session structure
 * Based on data-model.md SessionOutline interface
 */
export interface SessionOutline {
  /** Generated title based on prompt */
  title: string;

  /** Original user prompt */
  prompt: string;

  /** Input parameters used for generation */
  parameters: SessionParameters;

  /** Ordered list of encounters */
  encounters: Encounter[];

  /** Pacing information */
  intensityCurve: IntensityCurve;

  /** Resource management guidance */
  resourceManagement: ResourceManagement;

  /** Total estimated duration in minutes */
  totalDurationMinutes: number;

  /** Encounter type diversity count */
  encounterTypeCounts: Record<EncounterType, number>;

  /** Generation metadata */
  metadata: SessionMetadata;

  /** DM guidance notes */
  dmNotes: DMNotes;

  // ============================================================================
  // Feature 009: Location Overview Extension
  // ============================================================================

  /** Overall location description for the session setting */
  locationOverview?: LocationOverview;
}
