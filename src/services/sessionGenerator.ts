/**
 * Session Generator Service
 * Orchestrates session outline generation from natural language prompts
 */

import type { Encounter, EncounterType, IntensityLevel, SessionPhase } from '../models/Encounter.js';
import type { SessionOutline, DMNotes, IntensityCurve, ResourceManagement } from '../models/SessionOutline.js';
import type { SessionParameters, FocusType } from '../models/SessionParameters.js';
import type { LocationOverview } from '../models/LocationOverview.js';
import { buildEncounter, type ThemeContext } from './encounterBuilder.js';
import { calculateIntensityCurve, assignEncounterPhases, calculateResourceManagement } from './pacingCalculator.js';
import { getPacingForDuration, ENCOUNTER_TYPES } from './guideParser.js';
import { generateLocationOverview, generateEncounterArea, validateUniqueAreaNames } from './locationGenerator.js';
import { generateFlavorText, generateTransition, type FlavorTextContext, type TransitionContext } from './flavorTextGenerator.js';
import { generateEntityName, generateGroupName, type EntityContext } from './nameGenerator.js';
import type { NamedEntity, EntityCategory, EntityRole } from '../models/NamedEntity.js';

// ============================================================================
// T020: Theme detection from prompt keywords
// ============================================================================

/**
 * Theme patterns for encounter type weighting
 */
const THEME_PATTERNS: Record<string, { keywords: string[]; focus: FocusType }> = {
  heist: { keywords: ['infiltrate', 'steal', 'heist', 'sneak', 'break into', 'theft'], focus: 'exploration' },
  combat: { keywords: ['fight', 'battle', 'assault', 'attack', 'war', 'clear', 'defeat', 'kill', 'slay'], focus: 'combat' },
  investigation: { keywords: ['investigate', 'mystery', 'discover', 'find', 'search', 'uncover', 'solve'], focus: 'exploration' },
  social: { keywords: ['negotiate', 'diplomacy', 'court', 'intrigue', 'political', 'persuade', 'ally'], focus: 'roleplay' },
  rescue: { keywords: ['rescue', 'save', 'free', 'liberate', 'hostage', 'prisoner'], focus: 'balanced' },
  dungeon: { keywords: ['dungeon', 'cave', 'crypt', 'tomb', 'ruins', 'lair', 'mine'], focus: 'combat' },
  exploration: { keywords: ['explore', 'journey', 'travel', 'wilderness', 'expedition', 'quest'], focus: 'exploration' },
};

/**
 * Detect theme from prompt and determine appropriate focus
 * @param prompt User's session description
 * @returns Detected focus type based on theme
 */
export function detectTheme(prompt: string): FocusType {
  const lowerPrompt = prompt.toLowerCase();

  for (const [_theme, config] of Object.entries(THEME_PATTERNS)) {
    for (const keyword of config.keywords) {
      if (lowerPrompt.includes(keyword)) {
        return config.focus;
      }
    }
  }

  return 'balanced';
}

/**
 * Extract theme context from prompt for encounter generation
 */
export function extractThemeContext(prompt: string): ThemeContext {
  const lowerPrompt = prompt.toLowerCase();

  // Extract location hints
  const locationPatterns = [
    /(?:at|in|into|through)\s+(?:the\s+)?([a-z]+(?:'s)?\s*[a-z]*)/i,
    /([a-z]+(?:'s)?\s*(?:castle|estate|dungeon|cave|forest|city|town|temple|ruins|tower))/i,
  ];

  let location: string | undefined;
  for (const pattern of locationPatterns) {
    const match = prompt.match(pattern);
    if (match) {
      location = match[1].trim();
      break;
    }
  }

  // Extract objective
  const objectivePatterns = [
    /must\s+([a-z]+)/i,
    /need\s+to\s+([a-z]+)/i,
    /goal\s+(?:is\s+)?(?:to\s+)?([a-z]+)/i,
  ];

  let objective: string | undefined;
  for (const pattern of objectivePatterns) {
    const match = lowerPrompt.match(pattern);
    if (match) {
      objective = match[1];
      break;
    }
  }

  return {
    theme: prompt,
    location,
    objective,
  };
}

// ============================================================================
// T021: Encounter type weighting based on theme
// ============================================================================

/**
 * Get encounter type weights based on focus
 */
export function getEncounterTypeWeights(focus: FocusType): Record<EncounterType, number> {
  switch (focus) {
    case 'combat':
      return {
        'combat': 0.5,
        'skill-challenge': 0.1,
        'roleplay': 0.1,
        'trap': 0.2,
        'non-combat': 0.1,
      };
    case 'roleplay':
      return {
        'combat': 0.15,
        'skill-challenge': 0.25,
        'roleplay': 0.4,
        'trap': 0.05,
        'non-combat': 0.15,
      };
    case 'exploration':
      return {
        'combat': 0.15,
        'skill-challenge': 0.2,
        'roleplay': 0.15,
        'trap': 0.25,
        'non-combat': 0.25,
      };
    case 'balanced':
    default:
      return {
        'combat': 0.3,
        'skill-challenge': 0.2,
        'roleplay': 0.2,
        'trap': 0.15,
        'non-combat': 0.15,
      };
  }
}

/**
 * Select encounter types for a session based on weights and count
 */
export function selectEncounterTypes(
  count: number,
  focus: FocusType,
  minimumDiversity: number = 2
): EncounterType[] {
  const weights = getEncounterTypeWeights(focus);
  const types: EncounterType[] = [];
  const typeCounts: Record<EncounterType, number> = {
    'combat': 0,
    'skill-challenge': 0,
    'roleplay': 0,
    'trap': 0,
    'non-combat': 0,
  };

  // Ensure minimum diversity by including at least one of each major type
  const majorTypes: EncounterType[] = ['combat', 'roleplay', 'skill-challenge'];
  for (let i = 0; i < Math.min(minimumDiversity, count); i++) {
    const type = majorTypes[i % majorTypes.length];
    types.push(type);
    typeCounts[type]++;
  }

  // Fill remaining slots based on weights
  while (types.length < count) {
    const type = weightedRandomSelect(weights, typeCounts);
    types.push(type);
    typeCounts[type]++;
  }

  // Shuffle to avoid predictable ordering (but keep combat for climax position)
  return shuffleWithClimaxCombat(types);
}

/**
 * Weighted random selection of encounter type
 */
function weightedRandomSelect(
  weights: Record<EncounterType, number>,
  currentCounts: Record<EncounterType, number>
): EncounterType {
  const entries = Object.entries(weights) as [EncounterType, number][];
  const totalWeight = entries.reduce((sum, [_, w]) => sum + w, 0);

  let random = Math.random() * totalWeight;

  for (const [type, weight] of entries) {
    random -= weight;
    if (random <= 0) {
      return type;
    }
  }

  return 'combat'; // Fallback
}

/**
 * Shuffle encounter types but ensure combat appears near climax position
 */
function shuffleWithClimaxCombat(types: EncounterType[]): EncounterType[] {
  if (types.length < 3) return types;

  const combatIndex = types.indexOf('combat');
  if (combatIndex === -1) return types;

  // Move first combat to ~70% position (climax)
  const climaxPosition = Math.floor(types.length * 0.7);
  const result = [...types];
  result.splice(combatIndex, 1);
  result.splice(climaxPosition, 0, 'combat');

  return result;
}

// ============================================================================
// T031: generateSessionOutline() - Main orchestrator
// ============================================================================

/**
 * Generate a complete session outline from parameters
 */
export function generateSessionOutline(params: SessionParameters): SessionOutline {
  const startTime = Date.now();

  // Detect theme if focus not explicitly set
  const effectiveFocus = params.focus !== 'balanced' ? params.focus : detectTheme(params.prompt);
  const themeContext = extractThemeContext(params.prompt);

  // T014: Generate location overview from theme context
  const locationOverview = generateLocationOverview(themeContext);

  // Calculate pacing and encounter count
  const pacing = getPacingForDuration(params.duration);
  const encounterCount = Math.round((pacing.encounterRange[0] + pacing.encounterRange[1]) / 2);

  // Select encounter types
  const encounterTypes = selectEncounterTypes(encounterCount, effectiveFocus);

  // Calculate intensity curve
  const totalMinutes = params.duration * 60;
  const intensityCurve = calculateIntensityCurve(totalMinutes);

  // T015: Build encounters with area generation
  const encounters = buildEncounters(
    encounterTypes,
    params.partyLevel,
    themeContext,
    intensityCurve,
    locationOverview
  );

  // Assign phases based on intensity curve
  const phasedEncounters = assignEncounterPhases(encounters, intensityCurve);

  // T037: Generate transitions between encounters (all but the last)
  for (let i = 0; i < phasedEncounters.length - 1; i++) {
    const currentEncounter = phasedEncounters[i];
    const nextEncounter = phasedEncounters[i + 1];

    // Only generate transitions if both encounters have areas
    if (currentEncounter.area && nextEncounter.area) {
      const transitionContext: TransitionContext = {
        fromArea: currentEncounter.area,
        toArea: nextEncounter.area,
        fromSequence: currentEncounter.sequence,
        nextEncounterType: nextEncounter.type,
      };
      currentEncounter.transitionToNext = generateTransition(transitionContext);
    }
  }

  // Calculate resource management
  const resourceManagement = calculateResourceManagement(phasedEncounters, params.duration);

  // Calculate total duration
  const totalDurationMinutes = phasedEncounters.reduce((sum, e) => sum + e.durationMinutes, 0);

  // Count encounter types
  const encounterTypeCounts = countEncounterTypes(phasedEncounters);

  // Generate DM notes
  const dmNotes = generateDMNotes(params, effectiveFocus, encounterTypeCounts);

  // Generate title
  const title = generateSessionTitle(params.prompt);

  const generationTimeMs = Date.now() - startTime;

  return {
    title,
    prompt: params.prompt,
    parameters: params,
    encounters: phasedEncounters,
    intensityCurve,
    resourceManagement,
    totalDurationMinutes,
    encounterTypeCounts,
    metadata: {
      generatedAt: new Date().toISOString(),
      generationTimeMs,
      guideVersion: '1.0.0',
    },
    dmNotes,
    locationOverview,
  };
}

/**
 * Build all encounters for the session
 */
function buildEncounters(
  types: EncounterType[],
  partyLevel: number,
  context: ThemeContext,
  intensityCurve: IntensityCurve,
  locationOverview?: LocationOverview
): Encounter[] {
  const phases: SessionPhase[] = ['opening', 'rising', 'climax', 'resolution'];
  const intensities: IntensityLevel[] = ['low', 'medium', 'high', 'low'];
  const existingAreaNames: string[] = [];

  return types.map((type, index) => {
    // Determine phase based on position
    const progress = index / types.length;
    let phaseIndex: number;
    if (progress < 0.15) phaseIndex = 0; // opening
    else if (progress < 0.5) phaseIndex = 1; // rising
    else if (progress < 0.85) phaseIndex = 2; // climax
    else phaseIndex = 3; // resolution

    const phase = phases[phaseIndex];
    const intensity = intensities[phaseIndex];

    // Determine difficulty based on phase
    const difficultyMap: Record<SessionPhase, 'easy' | 'medium' | 'hard' | 'deadly'> = {
      'opening': 'easy',
      'rising': 'medium',
      'climax': 'hard',
      'resolution': 'easy',
    };

    // T015: Generate encounter area if location overview available
    let area;
    if (locationOverview) {
      area = generateEncounterArea(locationOverview, type, phase, index + 1, existingAreaNames);
      existingAreaNames.push(area.name);
    }

    // Use area name for title if available
    const title = area?.name || generateEncounterTitleFromContext(type, phase, context, index);
    const description = generateEncounterDescription(type, phase, context);

    const encounter = buildEncounter({
      sequence: index + 1,
      type,
      title,
      description,
      partyLevel,
      intensity,
      phase,
      difficulty: difficultyMap[phase],
    });

    // Attach area to encounter
    if (area) {
      encounter.area = area;
    }

    // T024: Generate flavor text if area available
    if (area) {
      const flavorContext: FlavorTextContext = {
        area,
        encounterType: type,
        phase,
        intensity,
        hasEnemies: type === 'combat',
      };
      encounter.flavorText = generateFlavorText(flavorContext);
    }

    // T033: Generate named entities for combat and roleplay encounters
    if (type === 'combat' || type === 'roleplay') {
      encounter.namedEntities = generateEncounterEntities(type, phase, locationOverview?.name);
    }

    return encounter;
  });
}

/**
 * Generate encounter title from context
 */
function generateEncounterTitleFromContext(
  type: EncounterType,
  phase: SessionPhase,
  context: ThemeContext,
  index: number
): string {
  const typeNames: Record<EncounterType, string[]> = {
    'combat': ['Battle', 'Ambush', 'Fight', 'Confrontation'],
    'skill-challenge': ['Challenge', 'Obstacle', 'Test', 'Trial'],
    'roleplay': ['Meeting', 'Negotiation', 'Encounter', 'Conversation'],
    'trap': ['Trap', 'Hazard', 'Danger', 'Peril'],
    'non-combat': ['Discovery', 'Puzzle', 'Exploration', 'Secret'],
  };

  const names = typeNames[type];
  const name = names[index % names.length];
  const location = context.location || 'the Unknown';

  return `The ${name} of ${location}`;
}

/**
 * T033: Generate named entities for an encounter
 */
function generateEncounterEntities(
  type: EncounterType,
  phase: SessionPhase,
  locationTheme?: string
): NamedEntity[] {
  const entities: NamedEntity[] = [];

  // Determine entity count and roles based on encounter type and phase
  if (type === 'combat') {
    // Combat encounters have enemies
    const phaseRoles: Record<SessionPhase, { role: EntityRole; count: number }[]> = {
      'opening': [{ role: 'standard', count: 2 }],
      'rising': [{ role: 'elite', count: 1 }, { role: 'minion', count: 2 }],
      'climax': [{ role: 'boss', count: 1 }, { role: 'standard', count: 2 }],
      'resolution': [{ role: 'standard', count: 1 }],
    };

    const roles = phaseRoles[phase];
    const categories: EntityCategory[] = ['undead', 'beast', 'humanoid', 'monstrosity', 'elemental'];
    const selectedCategory = categories[Math.floor(Math.random() * categories.length)];

    for (const { role, count } of roles) {
      for (let i = 0; i < count; i++) {
        const context: EntityContext = {
          baseType: selectedCategory,
          category: selectedCategory,
          role,
          locationTheme,
          isGroup: false,
        };
        entities.push(generateEntityName(context));
      }
    }
  } else if (type === 'roleplay') {
    // Roleplay encounters have NPCs
    const npcRoles: EntityRole[] = phase === 'climax' ? ['leader', 'standard'] : ['standard'];
    for (const role of npcRoles) {
      const context: EntityContext = {
        baseType: 'humanoid',
        category: 'humanoid',
        role,
        locationTheme,
        isGroup: false,
      };
      entities.push(generateEntityName(context));
    }
  }

  return entities;
}

/**
 * Generate encounter description
 */
function generateEncounterDescription(
  type: EncounterType,
  phase: SessionPhase,
  context: ThemeContext
): string {
  const phaseDescriptions: Record<SessionPhase, string> = {
    'opening': 'Sets the stage for the adventure',
    'rising': 'Tension builds as stakes increase',
    'climax': 'The decisive moment of the session',
    'resolution': 'Aftermath and consequences',
  };

  const typeDescriptions: Record<EncounterType, string> = {
    'combat': 'Combat encounter with hostile forces',
    'skill-challenge': 'Structured challenge requiring multiple skill checks',
    'roleplay': 'Social interaction with NPCs',
    'trap': 'Environmental hazard or trap',
    'non-combat': 'Puzzle, exploration, or discovery',
  };

  return `${typeDescriptions[type]}. ${phaseDescriptions[phase]}.`;
}

/**
 * Count encounter types
 */
function countEncounterTypes(encounters: Encounter[]): Record<EncounterType, number> {
  const counts: Record<EncounterType, number> = {
    'combat': 0,
    'skill-challenge': 0,
    'roleplay': 0,
    'trap': 0,
    'non-combat': 0,
  };

  encounters.forEach(e => {
    counts[e.type]++;
  });

  return counts;
}

/**
 * Generate DM notes
 */
function generateDMNotes(
  params: SessionParameters,
  focus: FocusType,
  typeCounts: Record<EncounterType, number>
): DMNotes {
  const pacingAdjustments = generatePacingAdjustments(params.duration, typeCounts);
  const alternativePaths = generateAlternativePaths(focus);
  const backupEncounters = generateBackupEncounters(focus, params.partyLevel);

  return {
    pacingAdjustments,
    alternativePaths,
    backupEncounters,
  };
}

function generatePacingAdjustments(duration: number, typeCounts: Record<EncounterType, number>): string {
  if (typeCounts.roleplay > 2) {
    return 'If roleplay scenes run long, compress non-combat encounters or skip one';
  }
  if (typeCounts.combat > 2) {
    return 'If combat takes longer than expected, consider reducing enemy HP in later fights';
  }
  return 'Standard pacing expected; adjust based on player engagement';
}

function generateAlternativePaths(focus: FocusType): string {
  const alternatives: Record<FocusType, string> = {
    'combat': 'Players might attempt diplomacy; have NPC motivations ready',
    'roleplay': 'If negotiations fail, have combat fallback prepared',
    'exploration': 'Players might rush ahead; key discoveries should be unavoidable',
    'balanced': 'Multiple approaches viable; adapt to player choices',
  };
  return alternatives[focus];
}

function generateBackupEncounters(focus: FocusType, partyLevel: number): string {
  if (focus === 'combat') {
    return `If session runs short, add pursuit encounter (CR ${Math.max(1, partyLevel - 2)})`;
  }
  return 'If session runs short, extend roleplay or add exploration scene';
}

/**
 * Generate session title from prompt
 */
function generateSessionTitle(prompt: string): string {
  // Extract key nouns and verbs for title
  const words = prompt.split(/\s+/).filter(w => w.length > 3);
  const importantWords = words.slice(0, 5);

  // Capitalize first letter of each word
  const titleWords = importantWords.map(w =>
    w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
  );

  return titleWords.join(' ') || 'Untitled Session';
}

// ============================================================================
// T032: formatSessionOutput() - Render as markdown
// ============================================================================

/**
 * Format session outline as markdown string
 */
export function formatSessionOutput(outline: SessionOutline): string {
  const lines: string[] = [];

  // Header
  lines.push(`# Session Outline: ${outline.title}`);
  lines.push('');
  lines.push(`**Theme**: ${outline.prompt}`);
  lines.push(`**Party**: ${outline.parameters.partySize} players, level ${outline.parameters.partyLevel}`);
  lines.push(`**Duration**: ${outline.parameters.duration} hours (estimated: ${formatMinutes(outline.totalDurationMinutes)})`);
  lines.push(`**Focus**: ${capitalizeFirst(outline.parameters.focus)}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // T016: Location Overview section
  if (outline.locationOverview) {
    lines.push(`## Location: ${outline.locationOverview.name}`);
    lines.push('');
    lines.push(outline.locationOverview.atmosphere);
    if (outline.locationOverview.historyHint) {
      lines.push(outline.locationOverview.historyHint);
    }
    lines.push('');
    lines.push('### Environmental Features');
    for (const feature of outline.locationOverview.environmentalFeatures) {
      let featureLine = `- **${feature.name}**: ${feature.description}`;
      if (feature.hasMechanicalEffect && feature.mechanicalNote) {
        featureLine += ` *(${feature.mechanicalNote})*`;
      }
      lines.push(featureLine);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  // Encounters
  lines.push('## Encounters');
  lines.push('');

  for (const encounter of outline.encounters) {
    lines.push(formatEncounter(encounter));
    lines.push('');
  }

  lines.push('---');
  lines.push('');

  // Intensity Curve
  lines.push('## Intensity Curve');
  lines.push('');
  lines.push(formatIntensityCurve(outline.intensityCurve, outline.encounters));
  lines.push('');
  lines.push('---');
  lines.push('');

  // Resource Management
  lines.push('## Resource Management');
  lines.push('');
  lines.push(formatResourceManagement(outline.resourceManagement));
  lines.push('');
  lines.push('---');
  lines.push('');

  // DM Notes
  lines.push('## DM Notes');
  lines.push('');
  lines.push(`**Pacing**: ${outline.dmNotes.pacingAdjustments}`);
  lines.push(`**Alternatives**: ${outline.dmNotes.alternativePaths}`);
  lines.push(`**Backup**: ${outline.dmNotes.backupEncounters}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // Footer
  lines.push(`*Generated: ${outline.metadata.generatedAt} | Generation time: ${outline.metadata.generationTimeMs}ms | Guide Version: ${outline.metadata.guideVersion}*`);

  return lines.join('\n');
}

/**
 * Format a single encounter
 */
function formatEncounter(encounter: Encounter): string {
  const typeLabel = encounter.type.toUpperCase().replace('-', ' ');
  const intensityLabel = capitalizeFirst(encounter.intensity);
  const lines: string[] = [];

  // T017: Use area name as header if available
  const titleLine = `### ${encounter.sequence}. ${encounter.title}`;
  lines.push(titleLine);
  lines.push('');

  // T017: Add area description if available
  if (encounter.area) {
    lines.push(encounter.area.description);
    lines.push('');

    // Add sensory details
    if (encounter.area.sensoryDetails.length > 0) {
      for (const detail of encounter.area.sensoryDetails) {
        lines.push(`*${detail.detail}*`);
      }
      lines.push('');
    }

    // Add notable features
    if (encounter.area.notableFeatures.length > 0) {
      lines.push('**Notable Features**: ' + encounter.area.notableFeatures.join(', '));
      lines.push('');
    }
  }

  // T025: Add "Read Aloud" flavor text blockquote
  if (encounter.flavorText) {
    lines.push('#### Read Aloud');
    lines.push('');
    // Format as blockquote
    const flavorLines = encounter.flavorText.text.split('\n');
    for (const line of flavorLines) {
      lines.push(`> ${line}`);
    }
    lines.push('');
  }

  // T034: Add named entities section
  if (encounter.namedEntities && encounter.namedEntities.length > 0) {
    lines.push('#### Key Figures');
    lines.push('');
    for (const entity of encounter.namedEntities) {
      const titlePart = entity.title ? ` (${entity.title})` : '';
      lines.push(`- **${entity.name}**${titlePart}: ${entity.descriptor}`);
    }
    lines.push('');
  }

  // Encounter details line
  lines.push(`**Type**: ${typeLabel} | **Intensity**: ${intensityLabel} | **Duration**: ${encounter.durationMinutes} min`);

  // Add type-specific details
  if (encounter.cr !== undefined) {
    const crValue = Array.isArray(encounter.cr) ? encounter.cr.join(', ') : encounter.cr;
    lines.push(`**CR**: ${crValue}`);
  }

  if (encounter.dc !== undefined) {
    lines.push(`**DC**: ${encounter.dc}`);
  }

  if (encounter.trapDamage) {
    lines.push(`**Damage**: ${encounter.trapDamage}`);
  }

  if (encounter.successesRequired) {
    lines.push(`**Successes Required**: ${encounter.successesRequired}`);
  }

  if (encounter.dmNotes) {
    lines.push(`**DM Note**: ${encounter.dmNotes}`);
  }

  // T038: Add transition to next encounter
  if (encounter.transitionToNext) {
    lines.push('');
    lines.push('---');
    lines.push('');
    lines.push('#### Transition to Next');
    lines.push('');
    lines.push(`> ${encounter.transitionToNext.description}`);
    if (encounter.transitionToNext.travelMinutes) {
      lines.push(`*~${encounter.transitionToNext.travelMinutes} minutes of travel*`);
    }
  }

  return lines.join('\n');
}

/**
 * Format intensity curve section
 */
function formatIntensityCurve(curve: IntensityCurve, encounters: Encounter[]): string {
  const lines: string[] = [];

  // Group encounters by phase
  const byPhase: Record<SessionPhase, Encounter[]> = {
    'opening': [],
    'rising': [],
    'climax': [],
    'resolution': [],
  };

  encounters.forEach(e => byPhase[e.phase].push(e));

  const phases: Array<{ phase: SessionPhase; duration: number; intensity: string }> = [
    { phase: 'opening', duration: curve.openingDuration, intensity: 'Low' },
    { phase: 'rising', duration: curve.risingDuration, intensity: 'Medium' },
    { phase: 'climax', duration: curve.climaxDuration, intensity: 'High' },
    { phase: 'resolution', duration: curve.resolutionDuration, intensity: 'Low' },
  ];

  phases.forEach(({ phase, duration, intensity }) => {
    const phaseEncounters = byPhase[phase];
    const encounterList = phaseEncounters.map(e => e.title).join(', ') || 'None';
    lines.push(`**${capitalizeFirst(phase)}** (${duration} min): ${intensity} - ${encounterList}`);
  });

  return lines.join('\n');
}

/**
 * Format resource management section
 */
function formatResourceManagement(rm: ResourceManagement): string {
  const restPlacement = rm.shortRestAfter.length > 0
    ? `after encounter(s) ${rm.shortRestAfter.join(', ')}`
    : 'as needed';

  return `**Short Rests**: ${rm.shortRests} (${restPlacement})
**Expected HP Attrition**: ${capitalizeFirst(rm.expectedHpAttrition)}
**Expected Spell Usage**: ${capitalizeFirst(rm.expectedSpellSlotUsage)}
**Note**: ${rm.notes}`;
}

/**
 * Format minutes as hours and minutes string
 */
function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Capitalize first letter
 */
function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
