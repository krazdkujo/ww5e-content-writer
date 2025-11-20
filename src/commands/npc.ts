import { EnemyGeneratorAgent } from '../agents/enemyGenerator.js';
import { createInterface } from 'readline/promises';
import { existsSync } from 'fs';
import { join } from 'path';

// Parse arguments
const args = process.argv.slice(2);
const isQuick = args.includes('--quick');

function getArg(flag: string): string | null {
  const index = args.indexOf(flag);
  return index !== -1 ? args[index + 1] : null;
}

console.log('[NPC Generator] Starting NPC creation workflow...\n');

const startTime = Date.now();

// Input validation functions
function validatePartyLevel(level: string): number {
  const num = parseInt(level);
  if (isNaN(num) || num < 1 || num > 20) {
    console.error('[NPC Generator] ERROR: Party level must be between 1 and 20');
    process.exit(1);
  }
  return num;
}

function validatePartySize(size: string): number {
  const num = parseInt(size);
  if (isNaN(num) || num < 1 || num > 8) {
    console.error('[NPC Generator] ERROR: Party size must be between 1 and 8');
    process.exit(1);
  }
  return num;
}

function validateCR(cr: string): number {
  const num = parseFloat(cr);
  if (isNaN(num) || num < 0 || num > 30) {
    console.error('[NPC Generator] ERROR: CR must be between 0 and 30');
    process.exit(1);
  }
  return num;
}

function validateDifficulty(diff: string): 'easy' | 'medium' | 'hard' | 'deadly' {
  const normalized = diff.toLowerCase();
  if (!['easy', 'medium', 'hard', 'deadly'].includes(normalized)) {
    console.error('[NPC Generator] ERROR: Difficulty must be: easy, medium, hard, or deadly');
    process.exit(1);
  }
  return normalized as 'easy' | 'medium' | 'hard' | 'deadly';
}

// Slug disambiguation function
function findUniqueSlug(baseName: string): string {
  const baseSlug = baseName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

  let slug = baseSlug;
  let suffix = 2;

  while (existsSync(join('sources/enemies', slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}

// Interactive prompt helper
async function promptUser(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

try {
  // Parse command-line arguments
  let partySize = getArg('--party-size');
  let partyLevel = getArg('--party-level');
  let difficulty = getArg('--difficulty');
  let targetCR = getArg('--cr');
  let npcName = getArg('--name');
  let creatureType = getArg('--type');
  let size = getArg('--size');
  let alignment = getArg('--alignment');
  let campaignSetting = getArg('--setting');

  // Validation: Cannot provide both party data and direct CR (FR-016)
  if ((partyLevel || partySize) && targetCR) {
    console.error('[NPC Generator] ERROR: Cannot provide both party information and direct CR');
    console.error('[NPC Generator] Use either:');
    console.error('[NPC Generator]   - Party-based: --party-level and optionally --party-size, --difficulty');
    console.error('[NPC Generator]   - Direct CR: --cr');
    process.exit(1);
  }

  // Quick mode validation
  if (isQuick && !targetCR && !partyLevel) {
    console.error('[NPC Generator] ERROR: --quick mode requires either --party-level or --cr');
    console.error('[NPC Generator] Usage: /npc --quick --party-level 5');
    console.error('[NPC Generator]    or: /npc --quick --cr 3');
    process.exit(1);
  }

  // Interactive mode (if not quick and missing required info)
  if (!isQuick && !targetCR && !partyLevel) {
    console.log('[NPC Generator] Interactive mode - I\'ll ask you a few questions.\n');
    console.log('Note: You can skip questions by pressing Enter to use defaults.\n');

    // Ask for CR generation method
    console.log('How would you like to specify the NPC\'s challenge rating?');
    console.log('  A) Party-based (calculate CR from party size/level/difficulty)');
    console.log('  B) Direct CR (specify exact CR value)\n');

    const crMethod = await promptUser('Choice [A/B]: ');

    if (crMethod.toUpperCase() === 'B') {
      // Direct CR path
      const crInput = await promptUser('\nWhat Challenge Rating should the NPC be? [0-30]: ');
      targetCR = crInput;
    } else {
      // Party-based path (default)
      const levelInput = await promptUser('\nWhat is the average party level? [1-20]: ');
      partyLevel = levelInput;

      const sizeInput = await promptUser('How many players in the party? (default: 4) [1-8]: ');
      if (sizeInput) {
        partySize = sizeInput;
      }

      const diffInput = await promptUser('What encounter difficulty? (default: medium) [easy/medium/hard/deadly]: ');
      if (diffInput) {
        difficulty = diffInput;
      }
    }

    // Ask NPC customization questions
    console.log('\n--- NPC Customization (Optional) ---\n');

    const nameInput = await promptUser('What should the NPC be named? (leave blank for auto-generated): ');
    if (nameInput) {
      npcName = nameInput;
    }

    const typeInput = await promptUser('What type of creature? (default: humanoid): ');
    if (typeInput) {
      creatureType = typeInput;
    }

    const sizeInput = await promptUser('What size? (default: Medium) [Tiny/Small/Medium/Large/Huge/Gargantuan]: ');
    if (sizeInput) {
      size = sizeInput;
    }

    const alignInput = await promptUser('What alignment? (leave blank for neutral): ');
    if (alignInput) {
      alignment = alignInput;
    }

    const settingInput = await promptUser('Campaign setting theme? (leave blank for generic D&D): ');
    if (settingInput) {
      campaignSetting = settingInput;
    }
  }

  // Build the input object with validation
  const input: any = {};

  if (targetCR) {
    // Direct CR mode
    input.targetCR = validateCR(targetCR);
    console.log(`\n[NPC Generator] Using target CR: ${input.targetCR}`);
  } else {
    // Party-based mode
    if (!partyLevel) {
      console.error('[NPC Generator] ERROR: Party level is required for party-based generation');
      process.exit(1);
    }

    input.partyProfile = {
      size: partySize ? validatePartySize(partySize) : 4, // Default: 4 (FR-014)
      averageLevel: validatePartyLevel(partyLevel),
      difficulty: difficulty ? validateDifficulty(difficulty) : 'medium', // Default: medium (FR-014)
    };

    console.log(`\n[NPC Generator] Party: ${input.partyProfile.size} players, level ${input.partyProfile.averageLevel}, ${input.partyProfile.difficulty} encounter`);
  }

  // Add template customizations if provided
  if (npcName || creatureType || size || alignment || campaignSetting) {
    input.template = {};

    if (npcName) {
      input.template.name = npcName;
    }
    if (creatureType) {
      input.template.creatureType = creatureType;
    }
    if (size) {
      input.template.size = size;
    }
    if (alignment) {
      input.template.alignment = alignment;
    }
    if (campaignSetting) {
      input.template.campaignSetting = campaignSetting;
    }
  }

  // Generate the NPC
  console.log('\n[NPC Generator] Generating NPC...\n');

  const agent = new EnemyGeneratorAgent();
  const result = await agent.generate(input);

  // Note: Slug disambiguation is handled by EnemyGeneratorAgent internally
  // The agent already checks for existing slugs and appends suffixes as needed

  // Display results
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log('\n' + '='.repeat(60));
  console.log('NPC GENERATION COMPLETE');
  console.log('='.repeat(60));
  console.log(`\nName: ${result.statBlock.name}`);
  console.log(`Type: ${result.statBlock.type}`);
  console.log(`CR: ${result.statBlock.challengeRating} (${result.challengeRating.finalCR} actual)`);
  console.log(`HP: ${result.statBlock.hitPoints}`);
  console.log(`AC: ${result.statBlock.armorClass}`);
  console.log(`Size: ${result.statBlock.size}`);

  if (result.statBlock.alignment) {
    console.log(`Alignment: ${result.statBlock.alignment}`);
  }

  console.log('\n--- Files Created ---');
  console.log(`Stat Block: ${result.filePath}`);
  console.log(`Metadata: sources/enemies/${result.slug}/metadata.json`);
  console.log(`Latest: sources/enemies/${result.slug}/latest.md`);

  console.log('\n--- Stats ---');
  console.log(`Version: ${result.version}`);
  console.log(`Generation Time: ${result.metadata.generationTimeMs}ms`);
  console.log(`Balance Warnings: ${result.metadata.warningCount}`);

  if (result.metadata.warningCount > 0) {
    console.log('\nNOTE: Balance warnings are embedded in the stat block as HTML comments.');
    console.log('      Review the markdown file for details.');
  }

  console.log('\n--- CR Breakdown ---');
  console.log(`Target CR: ${result.challengeRating.targetCR}`);
  console.log(`Final CR: ${result.challengeRating.finalCR}`);
  console.log(`Defensive CR: ${result.challengeRating.defensiveCR} (HP: ${result.challengeRating.effectiveHP}, AC: ${result.statBlock.armorClass})`);
  console.log(`Offensive CR: ${result.challengeRating.offensiveCR} (DPR: ${result.challengeRating.damagePerRound}, Attack: ${result.challengeRating.attackBonus})`);
  console.log(`Variance: ${result.challengeRating.variance.toFixed(2)}`);

  if (Math.abs(result.challengeRating.variance) > 0.5) {
    console.log('\nWARNING: CR variance exceeds 0.5. Consider adjusting abilities for better balance.');
  }

  console.log('\n--- Quick Actions ---');
  console.log(`View NPC: cat "${result.filePath}"`);
  console.log(`Edit NPC: code "${result.filePath}"`);
  console.log(`View All Versions: ls sources/enemies/${result.slug}/`);

  console.log('\n' + '='.repeat(60));
  console.log(`[NPC Generator] Done! (${elapsed}s)`);
  console.log('='.repeat(60));

  process.exit(0);

} catch (error: any) {
  if (error.code === 'ENOENT' && error.path) {
    console.error(`\n[NPC Generator] ERROR: Cannot create directory: ${error.message}`);
    console.error('[NPC Generator] Check file system permissions');
    process.exit(2);
  }

  console.error(`\n[NPC Generator] UNEXPECTED ERROR: ${error.message}`);
  console.error(error.stack);
  process.exit(99);
}
