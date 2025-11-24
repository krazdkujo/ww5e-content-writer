// T028: Theme resolver for cascading template→settings→fallback resolution

import type { EnemyTemplate, CreatureSize, CreatureType, Alignment } from '../models/EnemyTemplate.js';
import type { DefaultTheme } from '../models/DefaultTheme.js';
import { readJSON } from '../utils/fileStorage.js';
import * as path from 'path';

let cachedDefaultTheme: DefaultTheme | null = null;

async function loadDefaultTheme(): Promise<DefaultTheme> {
  if (cachedDefaultTheme) {
    return cachedDefaultTheme;
  }

  const themePath = path.join(process.cwd(), 'settings', 'default-theme.json');
  cachedDefaultTheme = await readJSON<DefaultTheme>(themePath);
  return cachedDefaultTheme;
}

export interface ResolvedTheme {
  campaignSetting: string;
  creatureType: CreatureType;
  size: CreatureSize;
  alignment: Alignment;
  damageTypes: string[];
  preferredCombatRole: 'balanced' | 'tank' | 'striker';
  difficultyBias: number;
  preferMultiattack: boolean;
  descriptionTone: string;
  themeSource: 'template' | 'settings' | 'fallback';
}

function mapCombatRoleToPreferred(role: string): 'balanced' | 'tank' | 'striker' {
  switch (role) {
    case 'tank':
      return 'tank';
    case 'striker':
      return 'striker';
    case 'controller':
    case 'support':
    case 'balanced':
    default:
      return 'balanced';
  }
}

export async function resolveTheme(template?: EnemyTemplate): Promise<ResolvedTheme> {
  const defaultTheme = await loadDefaultTheme();

  if (!template) {
    // Use default theme from settings
    return {
      campaignSetting: defaultTheme.campaignSetting,
      creatureType: defaultTheme.defaultCreatureType,
      size: defaultTheme.defaultSize,
      alignment: defaultTheme.defaultAlignment,
      damageTypes: defaultTheme.commonDamageTypes,
      preferredCombatRole: mapCombatRoleToPreferred(defaultTheme.preferredCombatRole),
      difficultyBias: defaultTheme.difficultyBias,
      preferMultiattack: defaultTheme.preferMultiattack,
      descriptionTone: defaultTheme.descriptionTone,
      themeSource: 'settings',
    };
  }

  // Cascade: Template → Settings → Fallback
  return {
    campaignSetting: template.campaignSetting || defaultTheme.campaignSetting,
    creatureType: template.creatureType || defaultTheme.defaultCreatureType,
    size: template.size || defaultTheme.defaultSize,
    alignment: template.alignment || defaultTheme.defaultAlignment,
    damageTypes: template.damageTypes && template.damageTypes.length > 0
      ? template.damageTypes
      : defaultTheme.commonDamageTypes,
    preferredCombatRole: mapCombatRoleToPreferred(template.combatRole || defaultTheme.preferredCombatRole),
    difficultyBias: template.difficultyModifier !== undefined
      ? template.difficultyModifier
      : defaultTheme.difficultyBias,
    preferMultiattack: defaultTheme.preferMultiattack,
    descriptionTone: template.flavorText || defaultTheme.descriptionTone,
    themeSource: 'template',
  };
}

export function getThemeDescription(theme: ResolvedTheme): string {
  const parts: string[] = [];

  parts.push(`A ${theme.size} ${theme.creatureType}`);

  if (theme.campaignSetting !== 'Generic D&D 5E') {
    parts.push(`from the ${theme.campaignSetting} setting`);
  }

  parts.push(`with ${theme.alignment} alignment`);

  if (theme.damageTypes.length > 0) {
    parts.push(`using ${theme.damageTypes.join(', ')} damage`);
  }

  parts.push(`designed as a ${theme.preferredCombatRole} combatant`);

  return parts.join(', ') + '.';
}
