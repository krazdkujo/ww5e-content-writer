/**
 * Location Generator Service
 * Generates location overviews and encounter areas from session context
 * Feature: 009-session-location-flavor
 */

import type {
  LocationOverview,
  EncounterArea,
  EnvironmentalFeature,
  SensoryDetail,
  SenseType,
  ThreatLevel,
} from '../models/LocationOverview.js';
import type { EncounterType, SessionPhase, IntensityLevel } from '../models/Encounter.js';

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

// ============================================================================
// Theme-to-Location Mapping Constants (T008)
// ============================================================================

/**
 * Location type templates for different themes
 */
export const LOCATION_TEMPLATES: Record<string, {
  namePatterns: string[];
  atmospherePatterns: string[];
  dominantSense: Exclude<SenseType, 'taste'>;
  threatLevel: ThreatLevel;
  features: string[];
}> = {
  dungeon: {
    namePatterns: [
      'The {adjective} {structure} of {name}',
      'The {name} {structure}',
      '{name}\'s {adjective} {structure}',
    ],
    atmospherePatterns: [
      'The air hangs thick with {quality} and the tang of {smell}.',
      'Darkness presses close, broken only by {light}.',
      'Ancient stone walls echo with {sound}, their surfaces {texture}.',
    ],
    dominantSense: 'sight',
    threatLevel: 'dangerous',
    features: [
      'crumbling stonework',
      'ancient carvings',
      'collapsed passages',
      'water seepage',
      'flickering shadows',
      'strange echoes',
      'musty air',
      'cobwebs',
    ],
  },
  temple: {
    namePatterns: [
      'The {adjective} Temple of {deity}',
      'The {deity} Sanctum',
      '{name}\'s Sacred {structure}',
    ],
    atmospherePatterns: [
      'Incense and {quality} mingle in the still air.',
      'Faded murals of {subject} watch from {location}.',
      'A {quality} silence pervades this once-holy place.',
    ],
    dominantSense: 'smell',
    threatLevel: 'uneasy',
    features: [
      'cracked altar',
      'faded frescoes',
      'empty offering bowls',
      'broken statues',
      'ritual circles',
      'sacred pools',
      'prayer alcoves',
      'ceremonial braziers',
    ],
  },
  cave: {
    namePatterns: [
      'The {adjective} Caverns of {name}',
      'The {name} Depths',
      '{name}\'s {adjective} Hollow',
    ],
    atmospherePatterns: [
      'Dripping water echoes through {location}, creating a constant {sound}.',
      'The cave walls {texture}, catching {light} in strange patterns.',
      'Cold, damp air carries the scent of {smell} and {quality}.',
    ],
    dominantSense: 'sound',
    threatLevel: 'dangerous',
    features: [
      'stalactites',
      'underground pools',
      'narrow squeezes',
      'phosphorescent fungi',
      'bat colonies',
      'mineral deposits',
      'underground streams',
      'crystal formations',
    ],
  },
  forest: {
    namePatterns: [
      'The {adjective} Wood of {name}',
      'The {name} Forest',
      '{name}\'s {adjective} Grove',
    ],
    atmospherePatterns: [
      'Dappled {light} filters through the {quality} canopy above.',
      'The forest breathes with {sound}, alive with hidden movement.',
      'Ancient trees tower overhead, their bark {texture} with age.',
    ],
    dominantSense: 'sight',
    threatLevel: 'uneasy',
    features: [
      'tangled undergrowth',
      'fallen logs',
      'animal trails',
      'clearings',
      'ancient trees',
      'strange mushrooms',
      'hidden streams',
      'twisted roots',
    ],
  },
  urban: {
    namePatterns: [
      'The {adjective} District of {name}',
      'The {name} Quarter',
      '{name}\'s {adjective} Streets',
    ],
    atmospherePatterns: [
      'The {sound} of city life fills the {quality} streets.',
      'Buildings of {material} crowd together, their {feature} casting long shadows.',
      'The air carries {smell}, mingling with {quality} from nearby establishments.',
    ],
    dominantSense: 'sound',
    threatLevel: 'uneasy',
    features: [
      'narrow alleys',
      'crowded markets',
      'watchful guards',
      'beggars',
      'merchant stalls',
      'tavern signs',
      'lamp posts',
      'street performers',
    ],
  },
  ruins: {
    namePatterns: [
      'The {adjective} Ruins of {name}',
      'The Fallen {structure} of {name}',
      '{name}\'s {adjective} Remnants',
    ],
    atmospherePatterns: [
      'Nature reclaims what was once {quality}, vines creeping over {feature}.',
      'The ghosts of {quality} linger in these {adjective} halls.',
      'Silence reigns where {sound} once filled the air.',
    ],
    dominantSense: 'sight',
    threatLevel: 'dangerous',
    features: [
      'collapsed walls',
      'overgrown courtyards',
      'cracked foundations',
      'weathered statues',
      'faded inscriptions',
      'treasure hunters\' camps',
      'wild animal dens',
      'unstable floors',
    ],
  },
  underwater: {
    namePatterns: [
      'The {adjective} Depths of {name}',
      'The Sunken {structure} of {name}',
      '{name}\'s {adjective} Abyss',
    ],
    atmospherePatterns: [
      'Water filters the {light}, casting everything in shades of {color}.',
      'Currents carry the {quality} of the deep, swirling around {feature}.',
      'Sound travels strangely here, {quality} and distorted.',
    ],
    dominantSense: 'touch',
    threatLevel: 'deadly',
    features: [
      'coral formations',
      'kelp forests',
      'shipwrecks',
      'bioluminescent life',
      'underwater caves',
      'pressure changes',
      'thermal vents',
      'strong currents',
    ],
  },
};

/**
 * Area name components for generating unique encounter area names
 */
export const AREA_NAME_COMPONENTS = {
  adjectives: [
    'Forgotten', 'Silent', 'Broken', 'Hidden', 'Ancient', 'Cursed', 'Sacred',
    'Shadowed', 'Flooded', 'Collapsed', 'Twisted', 'Burning', 'Frozen', 'Corrupted',
    'Gilded', 'Rusted', 'Overgrown', 'Hollow', 'Sunken', 'Scorched',
  ],
  structures: [
    'Chamber', 'Hall', 'Corridor', 'Passage', 'Vault', 'Gallery', 'Alcove',
    'Sanctum', 'Crypt', 'Antechamber', 'Rotunda', 'Nave', 'Apse', 'Cloister',
    'Vestibule', 'Atrium', 'Grotto', 'Den', 'Lair', 'Throne Room',
  ],
  suffixes: [
    'of Bones', 'of Echoes', 'of Whispers', 'of Shadows', 'of the Fallen',
    'of the Lost', 'of Despair', 'of Remembrance', 'of Trials', 'of Judgment',
    'of the Faithful', 'of the Damned', 'of Secrets', 'of Sorrow', 'of Flame',
  ],
};

/**
 * Sensory detail templates by sense type
 */
export const SENSORY_TEMPLATES: Record<SenseType, string[]> = {
  sight: [
    'Flickering {light} casts dancing shadows across the {surface}.',
    'Dust motes drift lazily through shafts of {light}.',
    'The walls are {texture}, marked with {feature}.',
    '{Color} light spills from {source}, illuminating {feature}.',
    'Cracks web across the {surface}, revealing {what} beneath.',
  ],
  sound: [
    'The {sound} of {source} echoes through the space.',
    'A {quality} silence presses against your ears.',
    'Distant {sound} suggests {implication}.',
    'Your footsteps {quality} on the {surface}.',
    'The air carries the faint {sound} of {source}.',
  ],
  smell: [
    'The scent of {smell} hangs heavy in the air.',
    'A {quality} odor of {smell} assaults your senses.',
    'Faint traces of {smell} mingle with {smell2}.',
    'The air tastes of {smell} and {quality}.',
    'An unexpected whiff of {smell} drifts from {direction}.',
  ],
  touch: [
    'The {surface} feels {texture} beneath your fingers.',
    'A {quality} draft brushes against your skin.',
    'The air is {quality}, {heavy/light} with {element}.',
    'Moisture clings to every surface, {quality} and persistent.',
    'The temperature drops noticeably, raising {reaction}.',
  ],
  taste: [
    'A {quality} taste lingers on your tongue.',
    'The air is so thick with {element} you can taste it.',
    'Metallic tang suggests {implication}.',
  ],
};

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
 * Select multiple unique random items from an array
 */
function randomChoices<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, array.length));
}

/**
 * Detect location type from theme context
 */
function detectLocationType(context: ThemeContext): string {
  const theme = context.theme.toLowerCase();
  const location = context.location?.toLowerCase() || '';

  // Check for underwater/sunken
  if (theme.includes('sunken') || theme.includes('underwater') || theme.includes('submerged')) {
    return 'underwater';
  }
  // Check for temple/sanctum
  if (theme.includes('temple') || theme.includes('sanctum') || theme.includes('shrine') || theme.includes('church')) {
    return 'temple';
  }
  // Check for cave/cavern
  if (theme.includes('cave') || theme.includes('cavern') || theme.includes('underground') || theme.includes('depths')) {
    return 'cave';
  }
  // Check for forest/wood
  if (theme.includes('forest') || theme.includes('wood') || theme.includes('grove') || theme.includes('jungle')) {
    return 'forest';
  }
  // Check for urban/city
  if (theme.includes('city') || theme.includes('town') || theme.includes('street') || theme.includes('district')) {
    return 'urban';
  }
  // Check for ruins
  if (theme.includes('ruin') || theme.includes('fallen') || theme.includes('ancient') || theme.includes('abandoned')) {
    return 'ruins';
  }
  // Check for dungeon (default underground)
  if (theme.includes('dungeon') || theme.includes('crypt') || theme.includes('tomb') || theme.includes('lair')) {
    return 'dungeon';
  }

  // Check location field
  if (location.includes('temple')) return 'temple';
  if (location.includes('cave')) return 'cave';
  if (location.includes('forest')) return 'forest';

  // Default to dungeon
  return 'dungeon';
}

/**
 * Generate a location name from template
 */
function generateLocationName(locationType: string, context: ThemeContext): string {
  const template = LOCATION_TEMPLATES[locationType] || LOCATION_TEMPLATES.dungeon;
  const pattern = randomChoice(template.namePatterns);

  const adjectives = ['Ancient', 'Forsaken', 'Cursed', 'Hidden', 'Lost', 'Forgotten', 'Shadowed', 'Sunken'];
  const structures = ['Halls', 'Chambers', 'Depths', 'Sanctum', 'Vault', 'Keep', 'Citadel'];
  const names = ['Kael\'thas', 'Mor\'duun', 'Velanthra', 'Zarkoth', 'Ashenmoor', 'Thornhelm', 'Duskfall'];
  const deities = ['the Drowned God', 'the Forgotten One', 'Shadows', 'the Moon', 'the Burning Eye'];

  // Try to extract a name from the prompt
  let extractedName: string | undefined;
  const nameMatch = context.theme.match(/(?:of|the)\s+([A-Z][a-z]+(?:'[a-z]+)?)/);
  if (nameMatch) {
    extractedName = nameMatch[1];
  }

  return pattern
    .replace('{adjective}', randomChoice(adjectives))
    .replace('{structure}', randomChoice(structures))
    .replace('{name}', extractedName || randomChoice(names))
    .replace('{deity}', randomChoice(deities));
}

/**
 * Generate atmosphere text from template
 */
function generateAtmosphere(locationType: string): string {
  const template = LOCATION_TEMPLATES[locationType] || LOCATION_TEMPLATES.dungeon;
  const pattern = randomChoice(template.atmospherePatterns);

  const qualities = ['moisture', 'decay', 'age', 'abandonment', 'danger', 'magic'];
  const smells = ['mold', 'ancient dust', 'decay', 'incense', 'brine', 'sulfur'];
  const lights = ['pale phosphorescence', 'distant torchlight', 'filtered sunlight', 'magical glow'];
  const sounds = ['dripping water', 'distant echoes', 'skittering', 'whispered voices'];
  const textures = ['rough', 'slick with moisture', 'covered in moss', 'crumbling'];

  return pattern
    .replace('{quality}', randomChoice(qualities))
    .replace('{smell}', randomChoice(smells))
    .replace('{light}', randomChoice(lights))
    .replace('{sound}', randomChoice(sounds))
    .replace('{texture}', randomChoice(textures))
    .replace('{subject}', 'forgotten gods')
    .replace('{location}', 'the walls')
    .replace('{material}', 'weathered stone')
    .replace('{feature}', 'tall facades')
    .replace('{color}', 'blue-green')
    .replace('{adjective}', 'oppressive');
}

// ============================================================================
// Location Generation Functions (T009-T013)
// ============================================================================

/**
 * T009: Generate overall location overview from theme context
 */
export function generateLocationOverview(
  context: ThemeContext,
  config: Partial<LocationGeneratorConfig> = {}
): LocationOverview {
  const cfg = { ...DEFAULT_LOCATION_CONFIG, ...config };
  const locationType = detectLocationType(context);
  const template = LOCATION_TEMPLATES[locationType] || LOCATION_TEMPLATES.dungeon;

  const featureCount = cfg.minFeatures + Math.floor(Math.random() * (cfg.maxFeatures - cfg.minFeatures + 1));

  return {
    name: generateLocationName(locationType, context),
    atmosphere: generateAtmosphere(locationType),
    historyHint: `This place was once ${randomChoice(['a thriving sanctuary', 'a seat of power', 'a place of worship', 'a fortress', 'a center of learning'])}, now ${randomChoice(['fallen to darkness', 'claimed by time', 'forgotten by all', 'haunted by the past'])}.`,
    environmentalFeatures: generateEnvironmentalFeatures(locationType, featureCount),
    threatLevel: template.threatLevel,
    dominantSense: template.dominantSense,
  };
}

/**
 * T010: Generate environmental features for a location
 */
export function generateEnvironmentalFeatures(
  theme: string,
  count: number
): EnvironmentalFeature[] {
  const template = LOCATION_TEMPLATES[theme] || LOCATION_TEMPLATES.dungeon;
  const selectedFeatures = randomChoices(template.features, count);

  const mechanicalNotes = [
    'difficult terrain',
    'dim light',
    'heavily obscured',
    'requires Athletics check to traverse',
    'provides half cover',
    'hazardous (1d6 damage)',
  ];

  return selectedFeatures.map((feature, index) => {
    const hasMechanical = Math.random() < 0.4; // 40% chance of mechanical effect
    return {
      name: feature.charAt(0).toUpperCase() + feature.slice(1),
      description: generateFeatureDescription(feature, theme),
      hasMechanicalEffect: hasMechanical,
      mechanicalNote: hasMechanical ? randomChoice(mechanicalNotes) : undefined,
    };
  });
}

/**
 * Generate a description for an environmental feature
 */
function generateFeatureDescription(feature: string, theme: string): string {
  const descriptions: Record<string, string[]> = {
    'crumbling stonework': [
      'Ancient masonry crumbles at a touch, leaving piles of debris.',
      'The stonework here has seen better centuries, gaps revealing darkness beyond.',
    ],
    'water seepage': [
      'Water trickles down the walls, pooling in low spots.',
      'Constant moisture has left the surfaces slick and treacherous.',
    ],
    'stalactites': [
      'Mineral formations hang from above like stone teeth.',
      'Dripping stalactites create an irregular ceiling of stone daggers.',
    ],
    'coral formations': [
      'Colorful coral has claimed these surfaces, creating an alien landscape.',
      'Sharp coral edges make navigation hazardous.',
    ],
    'collapsed passages': [
      'Rubble blocks what was once a wider corridor.',
      'Cave-ins have rendered some routes impassable.',
    ],
  };

  const templates = descriptions[feature] || [
    `${feature.charAt(0).toUpperCase() + feature.slice(1)} marks this area, a testament to its history.`,
    `The presence of ${feature} adds character to the space.`,
  ];

  return randomChoice(templates);
}

/**
 * T011: Generate sensory details for an area
 */
export function generateSensoryDetails(
  areaTheme: string,
  dominantSense: Exclude<SenseType, 'taste'>,
  count: number
): SensoryDetail[] {
  const senses: SenseType[] = ['sight', 'sound', 'smell', 'touch'];
  const details: SensoryDetail[] = [];

  // Always include the dominant sense first
  details.push({
    sense: dominantSense,
    detail: generateSensoryDetailText(dominantSense, areaTheme),
  });

  // Add additional senses, ensuring variety
  const otherSenses = senses.filter(s => s !== dominantSense);
  const additionalSenses = randomChoices(otherSenses, count - 1);

  for (const sense of additionalSenses) {
    details.push({
      sense,
      detail: generateSensoryDetailText(sense, areaTheme),
    });
  }

  return details;
}

/**
 * Generate text for a specific sensory detail
 */
function generateSensoryDetailText(sense: SenseType, theme: string): string {
  const sightDetails = [
    'Shadows dance at the edge of your torchlight.',
    'Dust motes drift lazily through the stale air.',
    'Pale light reveals weathered surfaces.',
    'Movement flickers in your peripheral vision.',
  ];
  const soundDetails = [
    'Distant dripping echoes through the space.',
    'An oppressive silence weighs on your ears.',
    'Faint scratching sounds from somewhere unseen.',
    'Your footsteps echo unnaturally.',
  ];
  const smellDetails = [
    'The scent of decay hangs in the air.',
    'Musty dampness fills your nostrils.',
    'An acrid chemical smell burns faintly.',
    'Old incense mingles with dust.',
  ];
  const touchDetails = [
    'A cold draft brushes against your skin.',
    'The air feels thick and heavy.',
    'Moisture clings to every surface.',
    'The temperature drops noticeably.',
  ];

  switch (sense) {
    case 'sight': return randomChoice(sightDetails);
    case 'sound': return randomChoice(soundDetails);
    case 'smell': return randomChoice(smellDetails);
    case 'touch': return randomChoice(touchDetails);
    default: return randomChoice(sightDetails);
  }
}

/**
 * T012: Generate encounter-specific area details
 */
export function generateEncounterArea(
  locationOverview: LocationOverview,
  encounterType: EncounterType,
  phase: SessionPhase,
  sequence: number,
  existingNames: string[] = []
): EncounterArea {
  const name = generateUniqueAreaName(encounterType, phase, existingNames);

  // Generate description based on encounter type and phase
  const description = generateAreaDescription(encounterType, phase, locationOverview);

  return {
    name,
    description,
    sensoryDetails: generateSensoryDetails(name, locationOverview.dominantSense, 2 + Math.floor(Math.random() * 2)),
    notableFeatures: generateNotableFeatures(encounterType, phase),
  };
}

/**
 * Generate a unique area name that hasn't been used
 */
function generateUniqueAreaName(
  encounterType: EncounterType,
  phase: SessionPhase,
  existingNames: string[]
): string {
  const { adjectives, structures, suffixes } = AREA_NAME_COMPONENTS;

  // Select structure based on encounter type
  const typeStructures: Record<EncounterType, string[]> = {
    'combat': ['Chamber', 'Hall', 'Arena', 'Lair', 'Throne Room'],
    'skill-challenge': ['Corridor', 'Passage', 'Bridge', 'Chasm', 'Vault'],
    'roleplay': ['Antechamber', 'Vestibule', 'Gallery', 'Atrium', 'Study'],
    'trap': ['Passage', 'Corridor', 'Hall', 'Alcove', 'Vault'],
    'non-combat': ['Sanctum', 'Crypt', 'Grotto', 'Alcove', 'Chamber'],
  };

  // Select adjective based on phase
  const phaseAdjectives: Record<SessionPhase, string[]> = {
    'opening': ['Silent', 'Hidden', 'Forgotten', 'Dusty'],
    'rising': ['Shadowed', 'Twisted', 'Crumbling', 'Ancient'],
    'climax': ['Burning', 'Corrupted', 'Cursed', 'Forsaken'],
    'resolution': ['Broken', 'Hollow', 'Sacred', 'Final'],
  };

  let attempts = 0;
  let name: string;

  do {
    const adj = randomChoice(phaseAdjectives[phase] || adjectives);
    const struct = randomChoice(typeStructures[encounterType] || structures);
    const includeSuffix = Math.random() < 0.5;

    name = includeSuffix
      ? `The ${adj} ${struct} ${randomChoice(suffixes)}`
      : `The ${adj} ${struct}`;

    attempts++;
  } while (existingNames.map(n => n.toLowerCase()).includes(name.toLowerCase()) && attempts < 20);

  return name;
}

/**
 * Generate area description based on context
 */
function generateAreaDescription(
  encounterType: EncounterType,
  phase: SessionPhase,
  location: LocationOverview
): string {
  const typeDescriptions: Record<EncounterType, string[]> = {
    'combat': [
      'This open space provides room for conflict, with debris offering potential cover.',
      'The chamber widens here, as if designed for confrontation.',
      'Signs of previous violence mark the walls and floor.',
    ],
    'skill-challenge': [
      'The way forward presents a significant obstacle.',
      'Natural hazards make progress here treacherous.',
      'This area tests the limits of skill and courage.',
    ],
    'roleplay': [
      'Evidence of habitation suggests this space is not abandoned.',
      'Personal effects and furnishings indicate recent use.',
      'This area seems suited for conversation rather than combat.',
    ],
    'trap': [
      'Something feels wrong about this passage.',
      'The architecture here seems deliberately designed.',
      'Careful observation reveals subtle irregularities.',
    ],
    'non-combat': [
      'Items of interest are scattered throughout the space.',
      'This area holds secrets waiting to be uncovered.',
      'Exploration may yield valuable discoveries.',
    ],
  };

  const base = randomChoice(typeDescriptions[encounterType]);
  const atmosphere = location.atmosphere.split('.')[0] + '.';

  return `${base} ${atmosphere}`;
}

/**
 * Generate notable features for an area
 */
function generateNotableFeatures(encounterType: EncounterType, phase: SessionPhase): string[] {
  const typeFeatures: Record<EncounterType, string[][]> = {
    'combat': [
      ['overturned furniture', 'weapon racks', 'scattered bones'],
      ['defensive positions', 'chokepoints', 'elevated platforms'],
    ],
    'skill-challenge': [
      ['unstable flooring', 'narrow ledges', 'gaps in the path'],
      ['rope bridges', 'crumbling stairs', 'flooded sections'],
    ],
    'roleplay': [
      ['comfortable seating', 'a hearth', 'personal belongings'],
      ['documents and books', 'maps on the wall', 'a desk'],
    ],
    'trap': [
      ['pressure plates', 'tripwires', 'discolored stones'],
      ['arrow slits', 'ceiling mechanisms', 'false floors'],
    ],
    'non-combat': [
      ['ancient artifacts', 'inscribed tablets', 'mysterious symbols'],
      ['locked chests', 'hidden alcoves', 'magical residue'],
    ],
  };

  return randomChoice(typeFeatures[encounterType] || typeFeatures['non-combat']);
}

/**
 * T013: Validate that area names are unique within a session
 */
export function validateUniqueAreaNames(areaNames: string[]): boolean {
  const uniqueNames = new Set(areaNames.map(n => n.toLowerCase()));
  return uniqueNames.size === areaNames.length;
}
