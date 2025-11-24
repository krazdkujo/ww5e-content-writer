// T017: Enemy stat block model with all D&D 5E fields

import type { CreatureSize, CreatureType, Alignment } from './EnemyTemplate.js';
import type { FlavorElements } from './FlavorElements.js';
import type { CustomAbility } from './CustomAbility.js';

export interface MovementSpeeds {
  walk: number;
  fly?: number;
  swim?: number;
  burrow?: number;
  climb?: number;
  hover?: boolean;
}

export interface AbilityScores {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export interface SavingThrows {
  strength?: number;
  dexterity?: number;
  constitution?: number;
  intelligence?: number;
  wisdom?: number;
  charisma?: number;
}

export interface Skills {
  [skillName: string]: number;
}

export interface SpecialAbility {
  name: string;
  description: string;
  isCustom?: boolean;
  warningIndex?: number;
}

export interface LegendaryAction {
  description: string;
  actions: SpecialAbility[];
}

export interface BalanceWarning {
  severity: "info" | "warning" | "critical";
  category: "damage" | "survivability" | "utility" | "non-standard" | "overpowered" | "underpowered" | "unclear" | "flavor-mechanics-mismatch" | "flavor-size-contradiction" | "ability-parsing-partial";
  abilityName: string;
  message: string;
  suggestion?: string;
  ruleViolated?: string;
  affectedAbility?: string;
  expectedMention?: string;
  actualText?: string;
}

export interface EnemyStatBlock {
  // Basic Information
  name: string;
  size: CreatureSize;
  type: CreatureType;
  alignment: Alignment;

  // Defensive Statistics
  armorClass: number;
  acSource?: string;
  hitPoints: number;
  hitDice: string;
  speed: MovementSpeeds;

  // Ability Scores
  abilityScores: AbilityScores;

  // Modifiers and Bonuses
  savingThrows?: SavingThrows;
  skills?: Skills;
  damageResistances?: string[];
  damageImmunities?: string[];
  damageVulnerabilities?: string[];
  conditionImmunities?: string[];

  // Senses and Communication
  senses: string[];
  languages: string[];

  // Challenge and Experience
  challengeRating: number;
  experiencePoints: number;

  // Special Traits (passive abilities)
  traits: SpecialAbility[];

  // Actions (active abilities)
  actions: SpecialAbility[];
  reactions?: SpecialAbility[];
  legendaryActions?: LegendaryAction;
  lairActions?: SpecialAbility[];

  // Metadata
  source: string;
  balanceWarnings: BalanceWarning[];
  themeGuidance?: string;

  // Flavor sections (added in 006-npc-flavor-integration)
  flavor?: FlavorElements;

  // Custom abilities added by user (added in 006-npc-flavor-integration)
  customAbilities?: CustomAbility[];
}

export function calculateAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatAbilityScore(score: number): string {
  const modifier = calculateAbilityModifier(score);
  const sign = modifier >= 0 ? '+' : '';
  return `${score} (${sign}${modifier})`;
}
