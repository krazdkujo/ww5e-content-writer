/**
 * Named Entity Models
 * Creative naming for creatures, NPCs, and groups
 * Feature: 009-session-location-flavor
 */

/**
 * Entity type categories for naming conventions
 */
export type EntityCategory =
  | 'elemental'
  | 'undead'
  | 'humanoid'
  | 'beast'
  | 'monstrosity'
  | 'fiend'
  | 'celestial'
  | 'construct'
  | 'group';

/**
 * Role of the entity in an encounter
 */
export type EntityRole = 'boss' | 'elite' | 'standard' | 'minion' | 'leader';

/**
 * A named entity in the session
 */
export interface NamedEntity {
  /** The creative name (e.g., "Cindermaw", "The Hollow Knight") */
  name: string;

  /** Entity category for naming pattern context */
  category: EntityCategory;

  /** Role in the encounter (boss, elite, standard, minion, leader) */
  role: EntityRole;

  /** Brief descriptor (e.g., "fire elemental guardian", "skeletal knight") */
  descriptor: string;

  /** Optional title or epithet */
  title?: string;

  /** Whether this is a named individual or group */
  isGroup: boolean;
}
