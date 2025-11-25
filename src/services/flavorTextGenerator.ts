/**
 * Flavor Text Generator Service
 * Generates read-aloud text and transitions for DM presentation
 * Feature: 009-session-location-flavor
 */

import type { FlavorText, FlavorTone, Transition } from '../models/FlavorText.js';
import type { EncounterArea } from '../models/LocationOverview.js';
import type { EncounterType, SessionPhase, IntensityLevel } from '../models/Encounter.js';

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

// ============================================================================
// Flavor Text Template Patterns (T019)
// ============================================================================

/**
 * Flavor text template patterns by encounter type
 */
export const FLAVOR_TEMPLATES: Record<EncounterType, string[]> = {
  combat: [
    'You {movement} into {area}, and {threat_intro}. {sensory_detail}. {tension_build}.',
    '{area_description}. {threat_presence}. {call_to_action}.',
    'The {area_quality} air {quality_verb} as you enter. {threat_reveal}. {danger_signal}.',
  ],
  'skill-challenge': [
    '{area_description}. Before you {obstacle}. {urgency}.',
    'You find yourself in {area}, faced with {challenge}. {sensory_detail}.',
    'The way forward is blocked by {obstacle}. {environment_pressure}. {time_hint}.',
  ],
  roleplay: [
    '{area_description}. {npc_presence}. {atmosphere}.',
    'You enter {area} and {npc_reaction}. {sensory_detail}.',
    '{transition_in}. {npc_description}. {mood_setting}.',
  ],
  trap: [
    '{area_description}. Something feels {wrong_quality} here. {warning_sign}.',
    'As you {movement}, {subtle_danger}. {sensory_hint}.',
    '{area_quality} surrounds you. {danger_hint}. {tension}.',
  ],
  'non-combat': [
    '{area_description}. {discovery}. {intrigue}.',
    'You {movement} and find {discovery}. {atmosphere}.',
    '{area_quality} pervades {area}. {sensory_detail}. {mystery}.',
  ],
};

/**
 * Tone-appropriate vocabulary
 */
export const TONE_VOCABULARY: Record<FlavorTone, {
  movements: string[];
  qualities: string[];
  verbs: string[];
  atmosphere: string[];
}> = {
  mysterious: {
    movements: ['step cautiously', 'move silently', 'creep forward', 'venture'],
    qualities: ['strange', 'otherworldly', 'enigmatic', 'peculiar'],
    verbs: ['whispers', 'shimmers', 'pulses', 'shifts'],
    atmosphere: ['An air of mystery hangs thick', 'Secrets seem to lurk in every shadow', 'The unknown beckons'],
  },
  tense: {
    movements: ['advance warily', 'push forward', 'steel yourself and enter', 'press on'],
    qualities: ['oppressive', 'heavy', 'charged', 'stifling'],
    verbs: ['crackles', 'thrums', 'weighs', 'presses'],
    atmosphere: ['Tension fills the air', 'Every nerve stands on edge', 'Danger feels imminent'],
  },
  welcoming: {
    movements: ['step into', 'enter', 'arrive at', 'come upon'],
    qualities: ['warm', 'inviting', 'comfortable', 'pleasant'],
    verbs: ['glows', 'embraces', 'welcomes', 'soothes'],
    atmosphere: ['A sense of safety washes over you', 'Relief eases your shoulders', 'This place offers respite'],
  },
  ominous: {
    movements: ['descend into', 'creep toward', 'approach reluctantly', 'force yourself into'],
    qualities: ['foreboding', 'dread-filled', 'malevolent', 'cursed'],
    verbs: ['looms', 'threatens', 'promises', 'warns'],
    atmosphere: ['Dread settles in your stomach', 'Evil has touched this place', 'Something terrible happened here'],
  },
  urgent: {
    movements: ['rush into', 'burst through', 'sprint toward', 'charge into'],
    qualities: ['desperate', 'critical', 'fleeting', 'precious'],
    verbs: ['races', 'pounds', 'screams', 'demands'],
    atmosphere: ['Time is running out', 'Every second counts', 'Urgency drives your steps'],
  },
  calm: {
    movements: ['walk into', 'step through', 'wander into', 'find yourself in'],
    qualities: ['peaceful', 'still', 'quiet', 'serene'],
    verbs: ['settles', 'rests', 'waits', 'exists'],
    atmosphere: ['Tranquility pervades the space', 'A moment of peace presents itself', 'Stillness offers reflection'],
  },
};

/**
 * Transition templates for connecting areas
 */
export const TRANSITION_TEMPLATES: string[] = [
  'A {passage_type} leads {direction}, the {environmental_shift}.',
  'Beyond {exit_point}, {travel_description}.',
  'You {movement_verb} {distance}, {observation}.',
  '{direction_phrase}, {path_description}. {foreshadowing}.',
  'The {passage_type} {quality_verb} as you {movement_verb}. {environmental_change}.',
];

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Select a random item from an array
 */
function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Count sentences in text
 */
function countSentences(text: string): number {
  const matches = text.match(/[.!?]+/g);
  return matches ? matches.length : 0;
}

// ============================================================================
// Flavor Text Generation Functions (T020-T023)
// ============================================================================

/**
 * T020: Determine appropriate tone based on encounter context
 */
export function determineTone(
  encounterType: EncounterType,
  phase: SessionPhase,
  intensity: IntensityLevel
): FlavorTone {
  // Phase-based primary tones
  const phaseTones: Record<SessionPhase, FlavorTone[]> = {
    'opening': ['mysterious', 'calm', 'welcoming'],
    'rising': ['tense', 'mysterious', 'ominous'],
    'climax': ['tense', 'urgent', 'ominous'],
    'resolution': ['calm', 'welcoming', 'mysterious'],
  };

  // Encounter type modifiers
  const typeTones: Record<EncounterType, FlavorTone[]> = {
    'combat': ['tense', 'ominous', 'urgent'],
    'skill-challenge': ['tense', 'urgent', 'mysterious'],
    'roleplay': ['welcoming', 'calm', 'mysterious'],
    'trap': ['ominous', 'tense', 'mysterious'],
    'non-combat': ['mysterious', 'calm', 'welcoming'],
  };

  // Intensity modifiers
  const intensityBias: Record<IntensityLevel, FlavorTone[]> = {
    'low': ['calm', 'welcoming', 'mysterious'],
    'medium': ['tense', 'mysterious', 'ominous'],
    'high': ['urgent', 'tense', 'ominous'],
  };

  // Weight tones based on all factors
  const candidates = [
    ...phaseTones[phase],
    ...typeTones[encounterType],
    ...intensityBias[intensity],
  ];

  // Count occurrences and pick most common
  const counts = new Map<FlavorTone, number>();
  for (const tone of candidates) {
    counts.set(tone, (counts.get(tone) || 0) + 1);
  }

  let bestTone: FlavorTone = 'mysterious';
  let bestCount = 0;
  for (const [tone, count] of counts) {
    if (count > bestCount) {
      bestTone = tone;
      bestCount = count;
    }
  }

  return bestTone;
}

/**
 * T021: Check if text is written in second person
 */
export function isSecondPerson(text: string): boolean {
  const lowerText = text.toLowerCase();

  // Second person indicators
  const secondPersonWords = ['you', 'your', 'yourself', 'yourselves'];

  // First person indicators (should not be present)
  const firstPersonWords = ['i ', ' i ', 'me ', ' me ', 'my ', ' my ', 'we ', ' we ', 'us ', ' us ', 'our '];

  // Third person indicators (should not dominate)
  const thirdPersonWords = ['he ', 'she ', 'they ', 'him ', 'her ', 'them ', 'his ', 'its '];

  const hasSecondPerson = secondPersonWords.some(word => lowerText.includes(word));
  const hasFirstPerson = firstPersonWords.some(word => lowerText.includes(word));
  const hasThirdPerson = thirdPersonWords.some(word => lowerText.includes(word));

  // Valid if has second person and doesn't have first person
  // Third person is okay for describing NPCs/enemies
  return hasSecondPerson && !hasFirstPerson;
}

/**
 * T022: Validate flavor text meets requirements
 */
export function validateFlavorText(text: string): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  // Check length
  if (text.length < DEFAULT_FLAVOR_CONFIG.minLength) {
    issues.push(`Text too short (${text.length} chars, minimum ${DEFAULT_FLAVOR_CONFIG.minLength})`);
  }
  if (text.length > DEFAULT_FLAVOR_CONFIG.maxLength) {
    issues.push(`Text too long (${text.length} chars, maximum ${DEFAULT_FLAVOR_CONFIG.maxLength})`);
  }

  // Check sentence count
  const sentences = countSentences(text);
  if (sentences < DEFAULT_FLAVOR_CONFIG.minSentences) {
    issues.push(`Too few sentences (${sentences}, minimum ${DEFAULT_FLAVOR_CONFIG.minSentences})`);
  }
  if (sentences > DEFAULT_FLAVOR_CONFIG.maxSentences) {
    issues.push(`Too many sentences (${sentences}, maximum ${DEFAULT_FLAVOR_CONFIG.maxSentences})`);
  }

  // Check for second person
  if (!isSecondPerson(text)) {
    issues.push('Text should be written in second person (use "you", "your")');
  }

  // Check for mechanical spoilers
  const mechanicalPatterns = [
    /\bHP\b/i,
    /\bAC\b/i,
    /\bCR\s*\d/i,
    /\bDC\s*\d/i,
    /\d+d\d+/,
    /hit points/i,
    /armor class/i,
  ];
  for (const pattern of mechanicalPatterns) {
    if (pattern.test(text)) {
      issues.push('Text should not contain mechanical information (HP, AC, CR, dice)');
      break;
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * T023: Generate read-aloud flavor text for an encounter
 */
export function generateFlavorText(
  context: FlavorTextContext,
  config: Partial<FlavorTextConfig> = {}
): FlavorText {
  const cfg = { ...DEFAULT_FLAVOR_CONFIG, ...config };
  const tone = determineTone(context.encounterType, context.phase, context.intensity);
  const vocab = TONE_VOCABULARY[tone];

  // Build flavor text based on encounter type
  const text = buildFlavorTextForType(context, vocab, tone);

  return {
    text,
    includesThreatPresence: context.hasEnemies || context.encounterType === 'combat',
    tone,
  };
}

/**
 * Build flavor text based on encounter type
 */
function buildFlavorTextForType(
  context: FlavorTextContext,
  vocab: typeof TONE_VOCABULARY[FlavorTone],
  tone: FlavorTone
): string {
  const area = context.area;
  const movement = randomChoice(vocab.movements);
  const quality = randomChoice(vocab.qualities);
  const atmosphere = randomChoice(vocab.atmosphere);

  // Get a sensory detail if available
  const sensoryDetail = area.sensoryDetails.length > 0
    ? area.sensoryDetails[0].detail
    : 'The air feels thick with anticipation.';

  // Build based on encounter type
  switch (context.encounterType) {
    case 'combat':
      return buildCombatFlavorText(movement, quality, sensoryDetail, atmosphere, context.hasEnemies);

    case 'skill-challenge':
      return buildSkillChallengeFlavorText(movement, quality, sensoryDetail, area);

    case 'roleplay':
      return buildRoleplayFlavorText(movement, quality, sensoryDetail, atmosphere);

    case 'trap':
      return buildTrapFlavorText(movement, quality, sensoryDetail);

    case 'non-combat':
      return buildNonCombatFlavorText(movement, quality, sensoryDetail, atmosphere);

    default:
      return `You ${movement} into the space. ${sensoryDetail} ${atmosphere}.`;
  }
}

function buildCombatFlavorText(
  movement: string,
  quality: string,
  sensoryDetail: string,
  atmosphere: string,
  hasEnemies: boolean
): string {
  const threatIntros = [
    'movement in the shadows catches your eye',
    'a low growl echoes from the darkness',
    'hostile forms emerge from concealment',
    'the scrape of weapons being drawn reaches your ears',
    'predatory eyes gleam in the dim light',
  ];

  const tensionBuilds = [
    'Every instinct screams danger.',
    'There is no avoiding what comes next.',
    'Steel yourself for what awaits.',
    'The moment of confrontation is at hand.',
  ];

  const threatIntro = hasEnemies ? randomChoice(threatIntros) : 'something stirs in the shadows';

  return `You ${movement} into the ${quality} chamber, and ${threatIntro}. ${sensoryDetail} ${randomChoice(tensionBuilds)}`;
}

function buildSkillChallengeFlavorText(
  movement: string,
  quality: string,
  sensoryDetail: string,
  area: EncounterArea
): string {
  const obstacles = [
    'lies a seemingly impassable obstacle',
    'the path forward is blocked',
    'a significant challenge presents itself',
    'you face a test of skill and nerve',
  ];

  const urgencies = [
    'There must be a way through.',
    'Careful planning may reveal a solution.',
    'Success will require both wit and courage.',
    'The wrong move could prove costly.',
  ];

  return `You ${movement} and find yourself facing a ${quality} challenge. ${sensoryDetail} ${randomChoice(obstacles)}. ${randomChoice(urgencies)}`;
}

function buildRoleplayFlavorText(
  movement: string,
  quality: string,
  sensoryDetail: string,
  atmosphere: string
): string {
  const npcPresences = [
    'A figure awaits your arrival.',
    'You are not alone here.',
    'Someone watches your approach with interest.',
    'A presence makes itself known.',
  ];

  return `You ${movement} into a ${quality} space. ${sensoryDetail} ${randomChoice(npcPresences)} ${atmosphere}.`;
}

function buildTrapFlavorText(
  movement: string,
  quality: string,
  sensoryDetail: string
): string {
  const wrongQualities = ['wrong', 'off', 'dangerous', 'too quiet', 'too perfect'];
  const warningSigns = [
    'Your instincts urge caution.',
    'Something here is not what it seems.',
    'The hairs on the back of your neck stand up.',
    'Trust nothing in this place.',
  ];

  return `You ${movement} carefully, but something feels ${randomChoice(wrongQualities)} about this passage. ${sensoryDetail} ${randomChoice(warningSigns)}`;
}

function buildNonCombatFlavorText(
  movement: string,
  quality: string,
  sensoryDetail: string,
  atmosphere: string
): string {
  const discoveries = [
    'Your attention is drawn to something unusual.',
    'A point of interest reveals itself.',
    'This place holds secrets worth uncovering.',
    'There is more here than first meets the eye.',
  ];

  return `You ${movement} into the ${quality} area. ${sensoryDetail} ${randomChoice(discoveries)} ${atmosphere}.`;
}

/**
 * T036: Generate transition description between encounters (US4)
 */
export function generateTransition(context: TransitionContext): Transition {
  const passageTypes = ['narrow corridor', 'winding passage', 'broad hallway', 'cramped tunnel', 'stone stairway'];
  const directions = ['deeper into the complex', 'to the north', 'around a sharp corner', 'down a sloping path'];
  const environmentalShifts = [
    'air growing colder with each step',
    'darkness deepening around you',
    'sound of your footsteps echoing differently',
    'walls changing from worked stone to rough rock',
  ];
  const movements = ['proceed', 'make your way', 'travel', 'advance', 'continue'];
  const distances = ['a short distance', 'several minutes', 'what feels like ages', 'cautiously'];

  const description = `A ${randomChoice(passageTypes)} leads ${randomChoice(directions)}, the ${randomChoice(environmentalShifts)}.`;

  return {
    fromSequence: context.fromSequence,
    toSequence: context.fromSequence + 1,
    description,
    travelMinutes: 2 + Math.floor(Math.random() * 8),
    environmentalShift: randomChoice(environmentalShifts),
  };
}
