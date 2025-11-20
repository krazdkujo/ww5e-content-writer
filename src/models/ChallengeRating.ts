// T010: Base CR table types for DMG Chapter 9 calculations

export interface CRTableRow {
  cr: number;
  proficiencyBonus: number;
  armorClass: number;
  hpMin: number;
  hpMax: number;
  attackBonus: number;
  damagePerRoundMin: number;
  damagePerRoundMax: number;
  saveDC: number;
}

export interface CRTables {
  crByLevel: CRTableRow[];
  experiencePoints: Record<number, number>;
}

export interface ChallengeRating {
  targetCR: number;
  offensiveCR: number;
  defensiveCR: number;
  finalCR: number;
  proficiencyBonus: number;
  breakdown: {
    targetHP: number;
    targetAC: number;
    targetDamagePerRound: number;
    targetAttackBonus: number;
    actualHP: number;
    actualAC: number;
    actualDamagePerRound: number;
    actualAttackBonus: number;
    defensiveAdjustments: string[];
    offensiveAdjustments: string[];
  };
  isBalanced: boolean;
  variance: number;
}
