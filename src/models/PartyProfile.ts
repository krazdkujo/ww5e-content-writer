// T011: Party profile model with validation

export type EncounterDifficulty = "easy" | "medium" | "hard" | "deadly";

export interface PartyComposition {
  fighters: number;
  casters: number;
  halfCasters: number;
  rogues: number;
  tanks: number;
  healers: number;
}

export interface PartyProfile {
  size: number; // 1-8 players
  averageLevel: number; // 1-20
  difficulty: EncounterDifficulty;
  composition?: PartyComposition;
}

export function validatePartyProfile(profile: PartyProfile): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (profile.size < 1 || profile.size > 8) {
    errors.push(`Party size must be between 1 and 8, got ${profile.size}`);
  }

  if (profile.averageLevel < 1 || profile.averageLevel > 20) {
    errors.push(`Average level must be between 1 and 20, got ${profile.averageLevel}`);
  }

  if (profile.composition) {
    const totalRoles =
      profile.composition.fighters +
      profile.composition.casters +
      profile.composition.halfCasters +
      profile.composition.rogues +
      profile.composition.tanks +
      profile.composition.healers;

    if (totalRoles !== profile.size) {
      errors.push(`Composition roles (${totalRoles}) must equal party size (${profile.size})`);
    }
  }

  return { valid: errors.length === 0, errors };
}
