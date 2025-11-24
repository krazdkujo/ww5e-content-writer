// T027: Enemy Generator Agent - Main agent orchestrating enemy generation

import type { PartyProfile } from '../models/PartyProfile.js';
import type { EnemyStatBlock } from '../models/EnemyStatBlock.js';
import type { ChallengeRating } from '../models/ChallengeRating.js';
import type { EnemyTemplate } from '../models/EnemyTemplate.js';
import type { CustomFlavorInput } from '../models/CustomFlavorInput.js';
import type { CustomAbility } from '../models/CustomAbility.js';
import type { FlavorGenerationContext } from '../models/FlavorGenerationContext.js';
import type { SettingDocument } from '../flavor/setting-parser.js';
import { calculateTargetCR, calculateCR } from '../services/crCalculator.js';
import { generateStatBlock } from '../services/statBlockGenerator.js';
import { saveEnemy, type SaveEnemyOptions } from '../services/versionHistory.js';
import { calculateAbilityModifier } from '../models/EnemyStatBlock.js';
import { FlavorGenerator } from '../services/flavorGenerator.js';

export interface GenerateEnemyInput {
  partyProfile?: PartyProfile;
  targetCR?: number;
  template?: EnemyTemplate;
  // T021: Flavor generation inputs
  customAbilities?: CustomAbility[];
  customFlavor?: CustomFlavorInput;
  setting?: SettingDocument;
}

export interface GenerateEnemyOutput {
  statBlock: EnemyStatBlock;
  filePath: string;
  version: number;
  slug: string;
  challengeRating: ChallengeRating;
  metadata: {
    generationTimeMs: number;
    warningCount: number;
    // T024: Flavor generation timing metrics
    flavorGenerationTimeMs?: number;
  };
}

function calculateDamagePerRound(enemy: EnemyStatBlock): number {
  // Calculate expected damage per round from actions
  let totalDamage = 0;

  for (const action of enemy.actions) {
    // Look for damage dice patterns like "2d6 + 3" or "(2d6 + 3)"
    const damageMatch = action.description.match(/\((\d+d\d+)\s*\+\s*(\d+)\)/);
    if (damageMatch) {
      const [_, dice, modifier] = damageMatch;
      const [numDice, dieSize] = dice.split('d').map(Number);
      const avgPerDie = (dieSize + 1) / 2;
      const avgDamage = numDice * avgPerDie + Number(modifier);
      totalDamage += avgDamage;
    }
  }

  // If multiattack exists, multiply by number of attacks
  const multiattack = enemy.actions.find(a => a.name === 'Multiattack');
  if (multiattack) {
    const attacksMatch = multiattack.description.match(/makes (\d+) attacks/);
    if (attacksMatch) {
      const numAttacks = Number(attacksMatch[1]);
      // Divide by number of actions (excluding multiattack) then multiply by attacks
      const nonMultiattackActions = enemy.actions.filter(a => a.name !== 'Multiattack').length;
      if (nonMultiattackActions > 0) {
        totalDamage = (totalDamage / nonMultiattackActions) * numAttacks;
      }
    }
  }

  return Math.floor(totalDamage);
}

function calculateAttackBonus(enemy: EnemyStatBlock): number {
  // Extract attack bonus from first attack action
  for (const action of enemy.actions) {
    const attackMatch = action.description.match(/\+(\d+) to hit/);
    if (attackMatch) {
      return Number(attackMatch[1]);
    }
  }

  // Fallback: calculate from primary stat
  const strMod = calculateAbilityModifier(enemy.abilityScores.strength);
  const dexMod = calculateAbilityModifier(enemy.abilityScores.dexterity);
  const primaryMod = Math.max(strMod, dexMod);

  // Estimate proficiency bonus from CR
  const profBonus = Math.max(2, Math.floor(enemy.challengeRating / 4) + 2);

  return primaryMod + profBonus;
}

export class EnemyGeneratorAgent {
  async generate(input: GenerateEnemyInput): Promise<GenerateEnemyOutput> {
    const startTime = Date.now();

    // Step 1: Calculate target CR based on party parameters or use provided CR
    let targetCR: number;
    if (input.targetCR !== undefined) {
      targetCR = input.targetCR;
    } else if (input.partyProfile) {
      targetCR = await calculateTargetCR(input.partyProfile);
    } else {
      throw new Error('Must provide either targetCR or partyProfile');
    }

    // Step 2: Generate stat block with template and custom abilities
    const statBlock = await generateStatBlock({
      party: input.partyProfile || { size: 4, averageLevel: targetCR, difficulty: 'medium', composition: { fighters: 1, casters: 1, halfCasters: 0, rogues: 1, tanks: 1, healers: 0 } },
      targetCR,
      template: input.template,
      // T040: Pass custom abilities to stat block generator
      customAbilities: input.customAbilities,
    });

    // Step 3: Calculate actual CR for validation
    const damagePerRound = calculateDamagePerRound(statBlock);
    const attackBonus = calculateAttackBonus(statBlock);

    const challengeRating = await calculateCR(
      {
        hp: statBlock.hitPoints,
        ac: statBlock.armorClass,
        damagePerRound,
        attackBonus,
      },
      targetCR
    );

    // Step 4: Update stat block with calculated CR (in case it differs from target)
    statBlock.challengeRating = challengeRating.finalCR;

    // T021: Step 4.5: Generate flavor elements (always generated for User Story 1)
    const flavorStartTime = Date.now();
    const flavorGenerator = new FlavorGenerator();

    const flavorContext: FlavorGenerationContext = {
      statBlock,
      customAbilities: input.customAbilities || [],
      customFlavor: input.customFlavor,
      setting: input.setting,
      abilityHints: [], // Will be generated by FlavorGenerator.generate()
    };

    statBlock.flavor = await flavorGenerator.generate(flavorContext);
    const flavorGenerationTimeMs = Date.now() - flavorStartTime;

    // Step 5: Add balance warnings for CR variance
    if (!challengeRating.isBalanced) {
      statBlock.balanceWarnings.push({
        severity: challengeRating.variance > 1 ? 'warning' : 'info',
        category: 'non-standard',
        abilityName: 'CR Variance',
        message: `Actual CR (${challengeRating.finalCR}) differs from target CR (${targetCR}) by ${challengeRating.variance.toFixed(1)}`,
        suggestion:
          challengeRating.variance > 1
            ? 'Consider adjusting HP, AC, or damage output to match target CR'
            : undefined,
        ruleViolated: 'CR-VARIANCE',
      });
    }

    const generationTimeMs = Date.now() - startTime;

    // Step 6: Save to version history
    const saveResult = await saveEnemy({
      enemy: statBlock,
      input: {
        partySize: input.partyProfile?.size || 4,
        partyLevel: input.partyProfile?.averageLevel || targetCR,
        difficulty: input.partyProfile?.difficulty || 'medium',
        templateUsed: input.template?.name,
      },
      output: {
        targetCR,
        actualCR: challengeRating.finalCR,
        crVariance: challengeRating.variance,
        warningCount: statBlock.balanceWarnings.length,
        generationTimeMs,
      },
    });

    return {
      statBlock,
      filePath: saveResult.filePath,
      version: saveResult.version,
      slug: saveResult.slug,
      challengeRating,
      metadata: {
        generationTimeMs,
        warningCount: statBlock.balanceWarnings.length,
        // T024: Include flavor generation timing
        flavorGenerationTimeMs: flavorGenerationTimeMs > 0 ? flavorGenerationTimeMs : undefined,
      },
    };
  }
}
