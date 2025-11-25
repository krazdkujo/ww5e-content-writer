/**
 * Pacing Calculator Service
 * Handles intensity curve, phase assignment, and resource management calculations
 * Based on guides/session-design-guide.md Section 6
 */

import type { Encounter, SessionPhase } from '../models/Encounter.js';
import type { IntensityCurve, ResourceManagement } from '../models/SessionOutline.js';
import { getPacingForDuration, RESOURCE_COST_BY_TYPE } from './guideParser.js';

// ============================================================================
// T028: calculateIntensityCurve() - Session pacing calculation
// ============================================================================

/**
 * Calculate intensity curve for a session duration
 * Based on the 4-phase structure from Section 6
 * @param totalDurationMinutes Total session duration in minutes
 * @returns IntensityCurve with phase durations
 */
export function calculateIntensityCurve(totalDurationMinutes: number): IntensityCurve {
  // Standard phase distribution percentages from the guide
  // Opening: ~15%, Rising: ~35%, Climax: ~35%, Resolution: ~15%
  const openingDuration = Math.round(totalDurationMinutes * 0.15);
  const risingDuration = Math.round(totalDurationMinutes * 0.35);
  const climaxDuration = Math.round(totalDurationMinutes * 0.35);
  const resolutionDuration = totalDurationMinutes - openingDuration - risingDuration - climaxDuration;

  return {
    openingDuration,
    risingDuration,
    climaxDuration,
    resolutionDuration,
    description: formatIntensityCurveDescription(openingDuration, risingDuration, climaxDuration, resolutionDuration),
  };
}

/**
 * Format the intensity curve as a text description
 */
function formatIntensityCurveDescription(
  opening: number,
  rising: number,
  climax: number,
  resolution: number
): string {
  return `Opening (${opening} min): Low-Medium intensity - Establish context
Rising (${rising} min): Medium-High intensity - Encounters increase in stakes
Climax (${climax} min): High intensity - Most intense moment
Resolution (${resolution} min): Low-Medium intensity - Aftermath and setup`;
}

// ============================================================================
// T029: assignEncounterPhases() - Map encounters to intensity phases
// ============================================================================

/**
 * Assign phase to each encounter based on position and intensity curve
 * @param encounters Array of encounters to assign phases
 * @param intensityCurve The calculated intensity curve
 * @returns Encounters with phases assigned
 */
export function assignEncounterPhases(
  encounters: Encounter[],
  intensityCurve: IntensityCurve
): Encounter[] {
  if (encounters.length === 0) return [];

  const totalMinutes = intensityCurve.openingDuration +
    intensityCurve.risingDuration +
    intensityCurve.climaxDuration +
    intensityCurve.resolutionDuration;

  // Calculate phase boundaries as percentage of total
  const openingEnd = intensityCurve.openingDuration / totalMinutes;
  const risingEnd = (intensityCurve.openingDuration + intensityCurve.risingDuration) / totalMinutes;
  const climaxEnd = (totalMinutes - intensityCurve.resolutionDuration) / totalMinutes;

  // Track cumulative time to determine phase
  let cumulativeMinutes = 0;
  const totalEncounterTime = encounters.reduce((sum, e) => sum + e.durationMinutes, 0);

  return encounters.map((encounter, index) => {
    const progress = cumulativeMinutes / totalEncounterTime;
    cumulativeMinutes += encounter.durationMinutes;

    let phase: SessionPhase;
    let intensity = encounter.intensity;

    if (progress < openingEnd) {
      phase = 'opening';
      intensity = 'low';
    } else if (progress < risingEnd) {
      phase = 'rising';
      intensity = 'medium';
    } else if (progress < climaxEnd) {
      phase = 'climax';
      intensity = 'high';
    } else {
      phase = 'resolution';
      intensity = 'low';
    }

    return {
      ...encounter,
      phase,
      intensity,
    };
  });
}

// ============================================================================
// T030: calculateResourceManagement() - Resource tracking
// ============================================================================

/**
 * Calculate resource management expectations for a session
 * @param encounters The session's encounters
 * @param durationHours Session duration in hours
 * @returns ResourceManagement object
 */
export function calculateResourceManagement(
  encounters: Encounter[],
  durationHours: number
): ResourceManagement {
  const pacing = getPacingForDuration(durationHours);
  const shortRests = Math.round((pacing.shortRests[0] + pacing.shortRests[1]) / 2);

  // Calculate expected resource drain based on encounter types
  let combatCount = 0;
  let highResourceCount = 0;

  encounters.forEach(e => {
    if (e.type === 'combat') combatCount++;
    if (e.resourceCost === 'high') highResourceCount++;
  });

  // Determine HP attrition based on combat encounters
  let expectedHpAttrition: 'light' | 'moderate' | 'significant' = 'light';
  if (combatCount >= 3) {
    expectedHpAttrition = 'significant';
  } else if (combatCount >= 1) {
    expectedHpAttrition = 'moderate';
  }

  // Determine spell usage based on high-resource encounters
  let expectedSpellSlotUsage: 'minimal' | 'moderate' | 'heavy' = 'minimal';
  if (highResourceCount >= 3) {
    expectedSpellSlotUsage = 'heavy';
  } else if (highResourceCount >= 1) {
    expectedSpellSlotUsage = 'moderate';
  }

  // Calculate short rest placement (after climax encounters typically)
  const shortRestAfter: number[] = [];
  let climaxIndex = -1;

  // Find the climax encounter(s)
  encounters.forEach((e, i) => {
    if (e.phase === 'climax' && e.type === 'combat') {
      climaxIndex = i;
    }
  });

  // Place short rest after climax combat if present
  if (climaxIndex >= 0 && shortRests > 0) {
    shortRestAfter.push(climaxIndex + 1);
  }

  // For longer sessions, add another rest point
  if (shortRests > 1) {
    const midpoint = Math.floor(encounters.length / 2);
    if (!shortRestAfter.includes(midpoint)) {
      shortRestAfter.unshift(midpoint);
    }
  }

  // Generate resource notes
  const notes = generateResourceNotes(encounters, expectedSpellSlotUsage, expectedHpAttrition);

  return {
    shortRests,
    shortRestAfter,
    expectedSpellSlotUsage,
    expectedHpAttrition,
    notes,
  };
}

/**
 * Generate helpful notes about resource management
 */
function generateResourceNotes(
  encounters: Encounter[],
  spellUsage: 'minimal' | 'moderate' | 'heavy',
  hpAttrition: 'light' | 'moderate' | 'significant'
): string {
  const notes: string[] = [];

  // Spell slot advice
  if (spellUsage === 'heavy') {
    notes.push('Spellcasters should pace themselves; save high-level slots for climax');
  } else if (spellUsage === 'moderate') {
    notes.push('Moderate spell usage expected; utility spells useful early');
  } else {
    notes.push('Low magic pressure; spellcasters can be creative');
  }

  // HP advice
  if (hpAttrition === 'significant') {
    notes.push('Multiple combat encounters will test party HP; consider retreat options');
  } else if (hpAttrition === 'moderate') {
    notes.push('Some HP attrition expected; healing resources should suffice');
  }

  return notes.join('. ');
}

// ============================================================================
// Helper: Phase timing calculator
// ============================================================================

/**
 * Get the target duration for a specific phase
 */
export function getPhaseDuration(
  phase: SessionPhase,
  intensityCurve: IntensityCurve
): number {
  switch (phase) {
    case 'opening':
      return intensityCurve.openingDuration;
    case 'rising':
      return intensityCurve.risingDuration;
    case 'climax':
      return intensityCurve.climaxDuration;
    case 'resolution':
      return intensityCurve.resolutionDuration;
  }
}
