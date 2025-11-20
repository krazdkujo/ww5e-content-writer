// T019-T020: CR calculator using DMG formulas

import type { CRTables, ChallengeRating } from '../models/ChallengeRating.js';
import type { PartyProfile } from '../models/PartyProfile.js';
import { readJSON } from '../utils/fileStorage.js';
import * as path from 'path';

let cachedCRTables: CRTables | null = null;

export async function loadCRTables(): Promise<CRTables> {
  if (cachedCRTables) {
    return cachedCRTables;
  }

  const tablesPath = path.join(process.cwd(), 'sources', '5etools', 'rules', 'cr-tables.json');
  cachedCRTables = await readJSON<CRTables>(tablesPath);
  return cachedCRTables;
}

export async function calculateTargetCR(party: PartyProfile): Promise<number> {
  const tables = await loadCRTables();

  // Base CR determination based on party level and size
  // Per DMG encounter building rules:
  // - Easy: CR = level - 2 (min 0)
  // - Medium: CR = level
  // - Hard: CR = level + 2
  // - Deadly: CR = level + 4
  // Adjust for party size (4 is baseline)

  let baseCR = party.averageLevel;

  switch (party.difficulty) {
    case 'easy':
      baseCR = Math.max(0, party.averageLevel - 2);
      break;
    case 'medium':
      baseCR = party.averageLevel;
      break;
    case 'hard':
      baseCR = party.averageLevel + 2;
      break;
    case 'deadly':
      baseCR = party.averageLevel + 4;
      break;
  }

  // Adjust for party size (4 is baseline)
  if (party.size < 4) {
    baseCR = Math.max(0, baseCR - (4 - party.size));
  } else if (party.size > 4) {
    baseCR = baseCR + Math.floor((party.size - 4) / 2);
  }

  return Math.max(0, Math.min(30, baseCR));
}

function findCRRow(tables: CRTables, cr: number) {
  // Find closest CR in tables
  return tables.crByLevel.find(row => row.cr === cr) || tables.crByLevel[0];
}

export function calculateDefensiveCR(hp: number, ac: number, tables: CRTables): number {
  // Find base CR from HP
  let baseCR = 0;
  for (const row of tables.crByLevel) {
    if (hp >= row.hpMin && hp <= row.hpMax) {
      baseCR = row.cr;
      break;
    }
    if (hp < row.hpMin) {
      baseCR = row.cr;
      break;
    }
    baseCR = row.cr;
  }

  // Adjust for AC
  const crRow = findCRRow(tables, baseCR);
  const acDifference = ac - crRow.armorClass;
  const crAdjustment = Math.floor(acDifference / 2);

  return Math.max(0, baseCR + crAdjustment);
}

export function calculateOffensiveCR(
  damagePerRound: number,
  attackBonus: number,
  tables: CRTables
): number {
  // Find base CR from damage per round
  let baseCR = 0;
  for (const row of tables.crByLevel) {
    if (damagePerRound >= row.damagePerRoundMin && damagePerRound <= row.damagePerRoundMax) {
      baseCR = row.cr;
      break;
    }
    if (damagePerRound < row.damagePerRoundMin) {
      baseCR = row.cr;
      break;
    }
    baseCR = row.cr;
  }

  // Adjust for attack bonus
  const crRow = findCRRow(tables, baseCR);
  const attackDifference = attackBonus - crRow.attackBonus;
  const crAdjustment = Math.floor(attackDifference / 2);

  return Math.max(0, baseCR + crAdjustment);
}

export async function calculateCR(
  stats: {
    hp: number;
    ac: number;
    damagePerRound: number;
    attackBonus: number;
  },
  targetCR: number
): Promise<ChallengeRating> {
  const tables = await loadCRTables();

  const defensiveCR = calculateDefensiveCR(stats.hp, stats.ac, tables);
  const offensiveCR = calculateOffensiveCR(stats.damagePerRound, stats.attackBonus, tables);
  const finalCR = Math.round((defensiveCR + offensiveCR) / 2);

  const crRow = findCRRow(tables, finalCR);
  const targetRow = findCRRow(tables, targetCR);

  const variance = Math.abs(targetCR - finalCR);
  const isBalanced = variance <= 0.5;

  return {
    targetCR,
    offensiveCR,
    defensiveCR,
    finalCR,
    proficiencyBonus: crRow.proficiencyBonus,
    breakdown: {
      targetHP: targetRow.hpMin + Math.floor((targetRow.hpMax - targetRow.hpMin) / 2),
      targetAC: targetRow.armorClass,
      targetDamagePerRound: targetRow.damagePerRoundMin + Math.floor((targetRow.damagePerRoundMax - targetRow.damagePerRoundMin) / 2),
      targetAttackBonus: targetRow.attackBonus,
      actualHP: stats.hp,
      actualAC: stats.ac,
      actualDamagePerRound: stats.damagePerRound,
      actualAttackBonus: stats.attackBonus,
      defensiveAdjustments: [],
      offensiveAdjustments: [],
    },
    isBalanced,
    variance,
  };
}
