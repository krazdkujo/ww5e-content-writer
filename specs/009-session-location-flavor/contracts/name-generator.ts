/**
 * Name Generator Service Contract
 * Generates creative, evocative names for entities in sessions
 */

import type { NamedEntity, EntityCategory } from '../../../src/models/NamedEntity.js';

/**
 * Entity generation context
 */
export interface EntityContext {
  /** Base creature/NPC type (e.g., "water elemental", "cultist", "guard") */
  baseType: string;
  /** Category for naming pattern selection */
  category: EntityCategory;
  /** Role in encounter (e.g., "boss", "minion", "leader", "scout") */
  role: 'boss' | 'elite' | 'standard' | 'minion' | 'leader';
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

/**
 * Generate a creative name for an entity
 *
 * @param context - Entity context for name generation
 * @param config - Optional configuration overrides
 * @returns Named entity with creative name
 */
export function generateEntityName(
  context: EntityContext,
  config?: Partial<NameGeneratorConfig>
): NamedEntity;

/**
 * Generate a group name for multiple entities
 *
 * @param baseType - Base creature/NPC type
 * @param locationTheme - Location for thematic consistency
 * @returns Named entity representing the group
 */
export function generateGroupName(
  baseType: string,
  locationTheme?: string
): NamedEntity;

/**
 * Validate that a name is not generic
 *
 * @param name - Name to validate
 * @returns Validation result
 */
export function validateNotGeneric(name: string): {
  valid: boolean;
  reason?: string;
};

/**
 * Check name against generic patterns
 *
 * @param name - Name to check
 * @returns true if name matches a generic pattern
 */
export function isGenericName(name: string): boolean;

/**
 * Generic name patterns to reject
 */
export const GENERIC_NAME_PATTERNS: RegExp[] = [
  // Element + Creature patterns
  /^(Fire|Water|Earth|Air|Ice|Lightning|Frost|Flame|Storm)\s+(Elemental|Sprite|Spirit|Guardian|Sentinel)$/i,
  // Numbered designations
  /^(Guard|Cultist|Bandit|Goblin|Orc|Skeleton|Zombie|Ghoul)\s*[#\d]+$/i,
  /^(Guard|Cultist|Bandit|Goblin|Orc|Skeleton|Zombie|Ghoul)\s+[A-Z]$/i,
  // Childish names (ending in -y diminutive)
  /^[A-Z][a-z]{2,6}(y|ie|sy)$/,
  // Mr/Mrs/Ms titles with simple names
  /^(Mr|Mrs|Ms|Dr)\.\s+[A-Z][a-z]+$/i,
  // Single short words
  /^[A-Z][a-z]{1,4}$/,
  // Simple adjective + noun
  /^(Big|Small|Old|Young|Dark|Light|Red|Blue|Green)\s+[A-Z][a-z]+$/i,
];

/**
 * Category-specific naming patterns
 */
export const NAMING_PATTERNS: Record<EntityCategory, string[]> = {
  elemental: [
    '[NatureMetaphor] [Title]',      // "Surging Tide", "Cindermaw"
    'The [Descriptor] [Role]',       // "The Drowned Herald"
    '[Element]heart [Title]',        // "Stoneheart Sentinel"
  ],
  undead: [
    'The [Condition] [Role]',        // "The Hollow Knight"
    '[Adjective]bone',               // "Whisperbone"
    '[Title] of the [Place/Concept]', // "Lady of the Weeping Veil"
  ],
  humanoid: [
    '[Name] the [Epithet]',          // "Vexran the Gilded"
    '[Title] [Name]',                // "Sister Thornwick"
    '[Material/Color] [Role] [Name]', // "Iron Marshal Dusk"
  ],
  beast: [
    '[Behavior][Feature]',           // "Shadowstalk"
    '[Element]fang [Title]',         // "Frostfang Matron"
    'The [Material] [Creature]',     // "The Rust Burrower"
  ],
  monstrosity: [
    '[Descriptor] of [Place]',       // "Terror of the Deep"
    'The [Adjective] [Feature]',     // "The Writhing Mass"
    '[Name]-[Feature]',              // "Vex-Maw"
  ],
  fiend: [
    '[Infernal Name]',               // "Mal'zathrix"
    'The [Sin] [Form]',              // "The Gluttony Made Flesh"
    '[Title] [Name]',                // "Overseer Krath"
  ],
  celestial: [
    '[Virtue] [Form]',               // "Mercy Incarnate"
    'The [Light] [Role]',            // "The Dawn Warden"
    '[Name] of [Celestial Body]',    // "Solara of the Seventh Sun"
  ],
  construct: [
    'The [Material] [Form]',         // "The Iron Colossus"
    '[Creator]\'s [Creation]',       // "Valdris's Sentinel"
    '[Function] [Designation]',      // "Guardian Prime"
  ],
  group: [
    'The [Adjective] [Noun]s',       // "The Ashen Cloaks"
    '[Noun]s of the [Place/Concept]', // "Sons of the Broken Crown"
    'The [Noun] [Collective]',       // "The Gilded Masks"
  ],
};
