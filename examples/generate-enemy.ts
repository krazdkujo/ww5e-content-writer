// Example: Generate a balanced enemy for a party

import { EnemyGeneratorAgent } from '../src/agents/enemyGenerator.js';
import type { PartyProfile } from '../src/models/PartyProfile.js';

async function main() {
  const agent = new EnemyGeneratorAgent();

  // Example 1: Medium difficulty encounter for level 5 party
  console.log('Generating medium difficulty enemy for level 5 party...\n');

  const partyProfile: PartyProfile = {
    size: 4,
    averageLevel: 5,
    difficulty: 'medium',
    composition: {
      frontline: 2,
      backline: 2,
    },
  };

  const result = await agent.generate({ partyProfile });

  console.log('Generated Enemy:');
  console.log(`  Name: ${result.statBlock.name}`);
  console.log(`  CR: ${result.statBlock.challengeRating} (Target: ${result.challengeRating.targetCR})`);
  console.log(`  HP: ${result.statBlock.hitPoints} (${result.statBlock.hitDice})`);
  console.log(`  AC: ${result.statBlock.armorClass}`);
  console.log(`  Actions: ${result.statBlock.actions.map(a => a.name).join(', ')}`);
  console.log(`\nFile saved to: ${result.filePath}`);
  console.log(`Version: ${result.version}`);
  console.log(`Generation time: ${result.metadata.generationTimeMs}ms`);
  console.log(`Warnings: ${result.metadata.warningCount}`);

  if (result.metadata.warningCount > 0) {
    console.log('\nBalance Warnings:');
    result.statBlock.balanceWarnings.forEach(warning => {
      console.log(`  - [${warning.severity}] ${warning.message}`);
    });
  }

  console.log('\n---\n');

  // Example 2: Deadly encounter for small party
  console.log('Generating deadly encounter enemy for level 8 party of 3...\n');

  const deadlyParty: PartyProfile = {
    size: 3,
    averageLevel: 8,
    difficulty: 'deadly',
    composition: {
      frontline: 1,
      backline: 2,
    },
  };

  const result2 = await agent.generate({ partyProfile: deadlyParty });

  console.log('Generated Enemy:');
  console.log(`  Name: ${result2.statBlock.name}`);
  console.log(`  CR: ${result2.statBlock.challengeRating} (Target: ${result2.challengeRating.targetCR})`);
  console.log(`  HP: ${result2.statBlock.hitPoints}`);
  console.log(`  AC: ${result2.statBlock.armorClass}`);
  console.log(`\nFile saved to: ${result2.filePath}`);
}

main().catch(console.error);
