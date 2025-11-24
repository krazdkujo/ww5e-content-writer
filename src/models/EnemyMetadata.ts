// T026: Enemy metadata model for version tracking

import type { EncounterDifficulty } from './PartyProfile.js';

export interface VersionEntry {
  version: number;
  createdAt: string;
  filePath: string;
  input: {
    partySize: number;
    partyLevel: number;
    difficulty: EncounterDifficulty;
    templateUsed?: string;
    // Flavor parameters (added in 006-npc-flavor-integration)
    customAbilities?: string;
    customAppearance?: string;
    customBehavior?: string;
    customPersonality?: string;
    settingPath?: string;
  };
  output: {
    targetCR: number;
    actualCR: number;
    crVariance: number;
    warningCount: number;
    generationTimeMs: number;
    // Flavor generation metrics (added in 006-npc-flavor-integration)
    flavorGenerationTimeMs?: number;
    flavorValidationWarnings?: number;
  };
  changeDescription?: string;
  changedBy?: string;
  crDocumentationPath?: string | null;
}

export interface EnemyMetadata {
  name: string;
  slug: string;
  latestVersion: number;
  totalVersions: number;
  createdAt: string;
  updatedAt: string;
  versions: VersionEntry[];
  fileNamingVersion?: 'legacy' | 'slug-prefixed';
  migrationStatus?: 'not-started' | 'in-progress' | 'completed';
  deprecatedFiles?: string[];
}
