// T013: Default theme model

import type { CreatureType, CreatureSize, Alignment, CombatRole } from './EnemyTemplate.js';

export interface DefaultTheme {
  campaignSetting: string;
  defaultCreatureType: CreatureType;
  defaultSize: CreatureSize;
  defaultAlignment: Alignment;
  commonDamageTypes: string[];
  commonResistances: string[];
  commonImmunities: string[];
  preferredCombatRole: CombatRole;
  difficultyBias: number; // -1 to 1
  preferLegendaryActions: boolean;
  preferLairActions: boolean;
  preferMultiattack: boolean;
  descriptionTone: "gritty" | "heroic" | "dark" | "whimsical";
  namingConvention?: string;
}

export function validateDefaultTheme(theme: DefaultTheme): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (theme.difficultyBias < -1 || theme.difficultyBias > 1) {
    errors.push(`Difficulty bias must be between -1 and 1, got ${theme.difficultyBias}`);
  }

  return { valid: errors.length === 0, errors };
}
