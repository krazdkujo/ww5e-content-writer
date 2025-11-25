/**
 * Name Generator Service
 * Generates creative, evocative names for entities in sessions
 * Feature: 009-session-location-flavor
 */

import type { NamedEntity, EntityCategory, EntityRole } from '../models/NamedEntity.js';

/**
 * Entity generation context
 */
export interface EntityContext {
  /** Base creature/NPC type (e.g., "water elemental", "cultist", "guard") */
  baseType: string;
  /** Category for naming pattern selection */
  category: EntityCategory;
  /** Role in encounter (e.g., "boss", "minion", "leader", "scout") */
  role: EntityRole;
  /** Location theme for cultural context */
  locationTheme?: string;
  /** Whether this is a group of entities */
  isGroup: boolean;
}

/**
 * Name generation configuration
 */
export interface NameGeneratorConfig {
  /** Maximum name length */
  maxNameLength: number;
  /** Whether to include titles for boss/elite entities */
  includeTitles: boolean;
  /** Cultural style preference */
  culturalStyle: 'generic-fantasy' | 'elven' | 'dwarven' | 'orcish' | 'infernal' | 'celestial';
}

/**
 * Default configuration
 */
export const DEFAULT_NAME_CONFIG: NameGeneratorConfig = {
  maxNameLength: 50,
  includeTitles: true,
  culturalStyle: 'generic-fantasy',
};

// ============================================================================
// Generic Name Patterns to Reject (T027)
// ============================================================================

/**
 * Generic name patterns to reject
 */
export const GENERIC_NAME_PATTERNS: RegExp[] = [
  // Element + Creature patterns
  /^(Fire|Water|Earth|Air|Ice|Lightning|Frost|Flame|Storm)\s+(Elemental|Sprite|Spirit|Guardian|Sentinel)$/i,
  // Numbered designations
  /^(Guard|Cultist|Bandit|Goblin|Orc|Skeleton|Zombie|Ghoul|Soldier|Warrior)\s*[#\d]+$/i,
  /^(Guard|Cultist|Bandit|Goblin|Orc|Skeleton|Zombie|Ghoul|Soldier|Warrior)\s+[A-Z]$/i,
  // Childish names (ending in -y diminutive)
  /^[A-Z][a-z]{2,6}(y|ie|sy)$/,
  // Mr/Mrs/Ms titles with simple names
  /^(Mr|Mrs|Ms|Dr)\.\s+[A-Z][a-z]+$/i,
  // Single short words (less than 5 chars)
  /^[A-Z][a-z]{1,3}$/,
  // Simple adjective + noun
  /^(Big|Small|Old|Young|Dark|Light|Red|Blue|Green|Black|White)\s+[A-Z][a-z]+$/i,
  // Just the creature type alone
  /^(Elemental|Zombie|Skeleton|Ghost|Specter|Wraith|Goblin|Orc|Troll|Ogre)$/i,
];

// ============================================================================
// Naming Pattern Templates (T028)
// ============================================================================

/**
 * Category-specific naming patterns
 * Patterns use placeholders: {name}, {title}, {epithet}, {descriptor}, {element}, etc.
 */
export const NAMING_PATTERNS: Record<EntityCategory, string[]> = {
  elemental: [
    '{element}heart',
    '{element}maw',
    'The {descriptor} {title}',
    '{action}ing {element}',
    '{name} of the {element}',
    'The {adjective} {phenomenon}',
  ],
  undead: [
    'The {adjective} {role}',
    '{name}bone',
    '{title} of the {concept}',
    'The {condition} {form}',
    '{epithet} {name}',
    '{name} the {adjective}',
  ],
  humanoid: [
    '{name} the {epithet}',
    '{title} {name}',
    '{material} {role} {name}',
    '{name} {surname}',
    'The {adjective} {name}',
    '{role} {name} of {place}',
  ],
  beast: [
    '{behavior}{feature}',
    '{element}fang',
    'The {material} {creature}',
    '{name} the {adjective}',
    'Old {name}',
    'The {adjective} {beast_type}',
  ],
  monstrosity: [
    '{descriptor} of {place}',
    'The {adjective} {feature}',
    '{name}-{feature}',
    'The {name} Terror',
    '{adjective} {creature}',
    'That Which {action}s',
  ],
  fiend: [
    '{infernal_prefix}\'{name}',
    'The {sin} {form}',
    '{title} {name}',
    '{name} the {epithet}',
    'The {adjective} One',
    '{corruption} Incarnate',
  ],
  celestial: [
    '{virtue} {form}',
    'The {light} {role}',
    '{name} of {celestial_body}',
    '{title} {name}',
    'The {adjective} {messenger}',
    '{virtue} Incarnate',
  ],
  construct: [
    'The {material} {form}',
    '{creator}\'s {creation}',
    '{function} {designation}',
    'The {adjective} {construct_type}',
    '{name} Unit',
    'Guardian {designation}',
  ],
  group: [
    'The {adjective} {noun}s',
    '{noun}s of the {concept}',
    'The {noun} {collective}',
    'The {place} {faction}',
    'Brothers/Sisters of {concept}',
    'The {color} {symbol}s',
  ],
};

/**
 * Name component vocabularies
 */
export const NAME_COMPONENTS = {
  elements: ['Flame', 'Frost', 'Storm', 'Stone', 'Tide', 'Wind', 'Shadow', 'Light', 'Void', 'Thunder'],
  elementAdjectives: ['Surging', 'Roaring', 'Whispering', 'Raging', 'Eternal', 'Primal', 'Ancient'],
  titles: ['Herald', 'Sentinel', 'Guardian', 'Warden', 'Champion', 'Keeper', 'Master', 'Lord', 'Sovereign'],
  epithets: ['the Gilded', 'the Scarred', 'the Unbroken', 'the Cunning', 'the Merciless', 'the Silent', 'the Grim'],
  conditions: ['Hollow', 'Wailing', 'Rotting', 'Spectral', 'Bound', 'Forsaken', 'Eternal'],
  concepts: ['Weeping Veil', 'Broken Crown', 'Endless Night', 'Shattered Dawn', 'Lost Hope', 'Burning Oath'],
  materials: ['Iron', 'Bone', 'Shadow', 'Crystal', 'Obsidian', 'Gold', 'Silver', 'Brass', 'Copper'],
  behaviors: ['Shadow', 'Blood', 'Night', 'Death', 'Storm', 'Rage', 'Silent', 'Swift'],
  features: ['fang', 'claw', 'maw', 'talon', 'horn', 'scale', 'hide', 'eye'],
  sins: ['Wrath', 'Gluttony', 'Pride', 'Envy', 'Sloth', 'Greed', 'Lust'],
  virtues: ['Mercy', 'Justice', 'Hope', 'Faith', 'Valor', 'Grace', 'Light'],
  infernalPrefixes: ['Mal', 'Xar', 'Vor', 'Krath', 'Zul', 'Neth', 'Bael', 'Ash'],
  fantasyNames: ['Vexran', 'Thornwick', 'Ashford', 'Mordwyn', 'Kael', 'Seraphine', 'Valdris', 'Corvax'],
  groupNouns: ['Cloaks', 'Masks', 'Blades', 'Hands', 'Eyes', 'Sons', 'Daughters', 'Children'],
  collectives: ['Order', 'Brotherhood', 'Circle', 'Guild', 'Covenant', 'Legion', 'Cabal'],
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
 * Capitalize first letter of each word
 */
function titleCase(str: string): string {
  return str.replace(/\b\w/g, char => char.toUpperCase());
}

// ============================================================================
// Name Generation Functions (T029-T032)
// ============================================================================

/**
 * T029: Check if a name matches generic patterns that should be avoided
 */
export function isGenericName(name: string): boolean {
  for (const pattern of GENERIC_NAME_PATTERNS) {
    if (pattern.test(name)) {
      return true;
    }
  }
  return false;
}

/**
 * T030: Validate that a name is not generic, returning reason if invalid
 */
export function validateNotGeneric(name: string): { valid: boolean; reason?: string } {
  if (!name || name.trim().length === 0) {
    return { valid: false, reason: 'Name is empty' };
  }

  for (const pattern of GENERIC_NAME_PATTERNS) {
    if (pattern.test(name)) {
      return { valid: false, reason: `Name matches generic pattern: ${pattern.source}` };
    }
  }

  return { valid: true };
}

/**
 * T031: Generate a creative entity name based on context
 */
export function generateEntityName(
  context: EntityContext,
  config: Partial<NameGeneratorConfig> = {}
): NamedEntity {
  const cfg = { ...DEFAULT_NAME_CONFIG, ...config };
  const patterns = NAMING_PATTERNS[context.category];

  // Select a pattern based on role
  const patternIndex = context.role === 'boss' ? 0 : Math.floor(Math.random() * patterns.length);
  let pattern = patterns[patternIndex];

  // Fill in pattern placeholders based on category
  const name = fillPattern(pattern, context.category, context.role, cfg);

  // Ensure name is not generic (regenerate if needed, max 3 attempts)
  let finalName = name;
  let attempts = 0;
  while (isGenericName(finalName) && attempts < 3) {
    const altPattern = patterns[Math.floor(Math.random() * patterns.length)];
    finalName = fillPattern(altPattern, context.category, context.role, cfg);
    attempts++;
  }

  // Build descriptor
  const descriptor = buildDescriptor(context);

  // Determine title for boss/elite
  let title: string | undefined;
  if (cfg.includeTitles && (context.role === 'boss' || context.role === 'elite')) {
    title = randomChoice(NAME_COMPONENTS.titles);
  }

  return {
    name: finalName,
    category: context.category,
    role: context.role,
    descriptor,
    title,
    isGroup: context.isGroup,
  };
}

/**
 * Fill a pattern template with appropriate vocabulary
 */
function fillPattern(
  pattern: string,
  category: EntityCategory,
  role: EntityRole,
  config: NameGeneratorConfig
): string {
  let result = pattern;

  // Element substitutions
  result = result.replace('{element}', randomChoice(NAME_COMPONENTS.elements));
  result = result.replace('{descriptor}', randomChoice(NAME_COMPONENTS.elementAdjectives));
  result = result.replace('{action}', randomChoice(['Roar', 'Surge', 'Burn', 'Howl', 'Rage', 'Drift']));
  result = result.replace('{adjective}', randomChoice(NAME_COMPONENTS.elementAdjectives));
  result = result.replace('{phenomenon}', randomChoice(['Storm', 'Tide', 'Tempest', 'Inferno', 'Gale', 'Blaze']));

  // Undead substitutions
  result = result.replace('{condition}', randomChoice(NAME_COMPONENTS.conditions));
  result = result.replace('{form}', randomChoice(['Knight', 'Warden', 'Harbinger', 'Revenant', 'Specter']));
  result = result.replace('{concept}', randomChoice(NAME_COMPONENTS.concepts));

  // Humanoid substitutions
  result = result.replace('{material}', randomChoice(NAME_COMPONENTS.materials));
  result = result.replace('{surname}', randomChoice(['Blackwood', 'Ironforge', 'Stormwind', 'Darkholme', 'Ashvale']));
  result = result.replace('{place}', randomChoice(['the Fallen Keep', 'the Burning Wastes', 'the Shattered Coast', 'the Darkwood']));

  // Beast substitutions
  result = result.replace('{behavior}', randomChoice(NAME_COMPONENTS.behaviors));
  result = result.replace('{feature}', randomChoice(NAME_COMPONENTS.features));
  result = result.replace('{creature}', randomChoice(['Beast', 'Stalker', 'Hunter', 'Prowler']));
  result = result.replace('{beast_type}', randomChoice(['One', 'Predator', 'Terror', 'Nightmare']));

  // Fiend/celestial substitutions
  result = result.replace('{infernal_prefix}', randomChoice(NAME_COMPONENTS.infernalPrefixes));
  result = result.replace('{sin}', randomChoice(NAME_COMPONENTS.sins));
  result = result.replace('{virtue}', randomChoice(NAME_COMPONENTS.virtues));
  result = result.replace('{corruption}', randomChoice(['Despair', 'Ruin', 'Torment', 'Madness']));
  result = result.replace('{light}', randomChoice(['Dawn', 'Radiant', 'Golden', 'Shining']));
  result = result.replace('{celestial_body}', randomChoice(['the Morning Star', 'the Silver Moon', 'the Radiant Sun', 'the Heavens']));
  result = result.replace('{messenger}', randomChoice(['Herald', 'Voice', 'Emissary', 'Envoy']));

  // Construct substitutions
  result = result.replace('{creator}', randomChoice(['Mordecai', 'Valorian', 'The Archmage', 'Grimwold']));
  result = result.replace('{creation}', randomChoice(['Guardian', 'Sentinel', 'Protector', 'Warden']));
  result = result.replace('{function}', randomChoice(['Defense', 'Enforcement', 'Protection', 'Watch']));
  result = result.replace('{designation}', randomChoice(['Prime', 'Alpha', 'Apex', 'Major']));
  result = result.replace('{construct_type}', randomChoice(['Warden', 'Guardian', 'Sentinel', 'Protector']));

  // Group substitutions
  result = result.replace('{noun}', randomChoice(NAME_COMPONENTS.groupNouns));
  result = result.replace('{collective}', randomChoice(NAME_COMPONENTS.collectives));
  result = result.replace('{faction}', randomChoice(['Raiders', 'Warband', 'Cult', 'Legion']));
  result = result.replace('{color}', randomChoice(['Crimson', 'Shadow', 'Iron', 'Golden', 'Obsidian']));
  result = result.replace('{symbol}', randomChoice(['Hand', 'Fang', 'Eye', 'Crown', 'Blade']));

  // Common substitutions
  result = result.replace('{name}', randomChoice(NAME_COMPONENTS.fantasyNames));
  result = result.replace('{title}', randomChoice(NAME_COMPONENTS.titles));
  result = result.replace('{epithet}', randomChoice(NAME_COMPONENTS.epithets));
  result = result.replace('{role}', randomChoice(['Knight', 'Warden', 'Champion', 'Hunter', 'Guardian']));

  return result;
}

/**
 * Build a descriptor string for the entity
 */
function buildDescriptor(context: EntityContext): string {
  const roleDescriptors: Record<EntityRole, string> = {
    boss: 'formidable',
    elite: 'powerful',
    leader: 'commanding',
    standard: '',
    minion: 'lesser',
  };

  const categoryDescriptors: Record<EntityCategory, string> = {
    elemental: 'elemental entity',
    undead: 'undead creature',
    humanoid: 'humanoid',
    beast: 'beast',
    monstrosity: 'monstrous creature',
    fiend: 'fiendish entity',
    celestial: 'celestial being',
    construct: 'construct',
    group: 'group',
  };

  const roleDesc = roleDescriptors[context.role];
  const categoryDesc = categoryDescriptors[context.category];

  if (roleDesc) {
    return `${roleDesc} ${categoryDesc}`;
  }
  return categoryDesc;
}

/**
 * T032: Generate a name for a group of entities
 */
export function generateGroupName(
  baseType: string,
  locationTheme?: string
): NamedEntity {
  const groupPatterns = NAMING_PATTERNS.group;
  const pattern = randomChoice(groupPatterns);

  // Create group context
  const groupContext: EntityContext = {
    baseType,
    category: 'group',
    role: 'standard',
    locationTheme,
    isGroup: true,
  };

  const name = fillPattern(pattern, 'group', 'standard', DEFAULT_NAME_CONFIG);

  // Ensure not generic
  let finalName = name;
  let attempts = 0;
  while (isGenericName(finalName) && attempts < 3) {
    finalName = fillPattern(randomChoice(groupPatterns), 'group', 'standard', DEFAULT_NAME_CONFIG);
    attempts++;
  }

  return {
    name: finalName,
    category: 'group',
    role: 'standard',
    descriptor: `band of ${baseType}s`,
    isGroup: true,
  };
}
