// T012: Enemy template model for themed customization

export type CreatureSize = "Tiny" | "Small" | "Medium" | "Large" | "Huge" | "Gargantuan";

export type CreatureType =
  | "aberration"
  | "beast"
  | "celestial"
  | "construct"
  | "dragon"
  | "elemental"
  | "fey"
  | "fiend"
  | "giant"
  | "humanoid"
  | "monstrosity"
  | "ooze"
  | "plant"
  | "undead";

export type Alignment =
  | "lawful good"
  | "neutral good"
  | "chaotic good"
  | "lawful neutral"
  | "true neutral"
  | "chaotic neutral"
  | "lawful evil"
  | "neutral evil"
  | "chaotic evil"
  | "unaligned";

export type CombatRole = "tank" | "striker" | "controller" | "support" | "balanced";

export interface CustomAbility {
  name: string;
  description: string;
  type: "trait" | "action" | "reaction" | "legendary";
  actionType?: "trait" | "action" | "reaction" | "legendary";
}

export interface EnemyTemplate {
  name?: string;
  theme: string;
  creatureType?: CreatureType;
  size?: CreatureSize;
  alignment?: Alignment;
  damageTypes?: string[];
  resistances?: string[];
  immunities?: string[];
  vulnerabilities?: string[];
  combatRole?: CombatRole;
  preferredRange?: "melee" | "ranged" | "mixed";
  customAbilities?: CustomAbility[];
  notes?: string;

  // Movement properties
  movementSpeed?: number;
  flySpeed?: number;
  hover?: boolean;

  // Defense properties
  damageResistances?: string[];
  damageImmunities?: string[];

  // Senses and languages
  senses?: string[];
  languages?: string[];

  // Campaign setting
  campaignSetting?: string;

  // Difficulty modifier
  difficultyModifier?: number;

  // Flavor text
  flavorText?: string;
}
