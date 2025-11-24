import { EnemyGeneratorAgent } from '../agents/enemyGenerator.js';
import { createInterface } from 'readline/promises';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { generateCRDocumentation } from '../services/crDocumentation.js';
import { getCRDocumentationPath } from '../services/versionHistory.js';
import type { CRDocumentation, AbilityContribution } from '../models/CRDocumentation.js';
import type { EnemyStatBlock } from '../models/EnemyStatBlock.js';
import type { EnemyMetadata } from '../models/EnemyMetadata.js';
// T029-T037: Import custom ability and flavor support
import { parseCustomAbilities } from '../services/customAbilityIntegrator.js';
import type { CustomFlavorInput } from '../models/CustomFlavorInput.js';
import type { SettingDocument } from '../flavor/setting-parser.js';
import { parseSettingDocument } from '../flavor/setting-parser.js';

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

// Extract ability breakdown from stat block for CR documentation
function extractAbilityBreakdown(enemy: EnemyStatBlock): AbilityContribution[] {
  const abilities: AbilityContribution[] = [];

  // Extract from traits
  if (enemy.traits && enemy.traits.length > 0) {
    for (const trait of enemy.traits) {
      abilities.push({
        abilityName: trait.name,
        crImpact: 0, // Would need CR calculation to determine actual impact
        category: 'utility',
        isCustom: false,
        customDetails: null,
      });
    }
  }

  // Extract from actions
  if (enemy.actions && enemy.actions.length > 0) {
    for (const action of enemy.actions) {
      // Determine if offensive or utility based on description
      const isAttack = action.description.includes('attack') ||
                       action.description.includes('damage') ||
                       action.description.includes('hit');

      abilities.push({
        abilityName: action.name,
        crImpact: 0, // Would need CR calculation to determine actual impact
        category: isAttack ? 'offensive' : 'utility',
        isCustom: false,
        customDetails: null,
      });
    }
  }

  // Extract from legendary actions if present
  if (enemy.legendaryActions && enemy.legendaryActions.actions.length > 0) {
    for (const action of enemy.legendaryActions.actions) {
      abilities.push({
        abilityName: action.name,
        crImpact: 0,
        category: 'offensive',
        isCustom: false,
        customDetails: null,
      });
    }
  }

  return abilities;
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

  // T029-T032: Parse custom ability and flavor parameters
  const abilitiesParam = getArg('--abilities');
  const appearanceParam = getArg('--appearance');
  const flavorParam = getArg('--flavor');
  const settingDocPath = getArg('--setting-doc');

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
    console.error('[NPC Generator] Usage: /dnd-npc --quick --party-level 5');
    console.error('[NPC Generator]    or: /dnd-npc --quick --cr 3');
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

  // T034-T036: Process custom abilities and flavor
  if (abilitiesParam) {
    try {
      console.log('[NPC Generator] Parsing custom abilities...');
      const parseResult = parseCustomAbilities(abilitiesParam);

      if (parseResult.errors.length > 0) {
        console.error('[NPC Generator] ERROR: Failed to parse some abilities:');
        for (const error of parseResult.errors) {
          console.error(`  - ${error}`);
        }
        process.exit(1);
      }

      input.customAbilities = parseResult.abilities;
      console.log(`[NPC Generator] Parsed ${input.customAbilities.length} custom abilities`);
    } catch (error: any) {
      console.error(`[NPC Generator] ERROR: Failed to parse custom abilities: ${error.message}`);
      process.exit(1);
    }
  }

  if (appearanceParam || flavorParam) {
    input.customFlavor = {} as CustomFlavorInput;
    if (appearanceParam) {
      input.customFlavor.appearance = appearanceParam;
      console.log('[NPC Generator] Using custom appearance text');
    }
    if (flavorParam) {
      // For now, treat --flavor as behavior text
      // Could be enhanced to parse "behavior: X, personality: Y" format
      input.customFlavor.behavior = flavorParam;
      console.log('[NPC Generator] Using custom flavor text');
    }
  }

  // T037: Load setting document if provided
  if (settingDocPath) {
    try {
      console.log(`[NPC Generator] Loading setting document: ${settingDocPath}`);
      input.setting = await parseSettingDocument(settingDocPath);
      console.log(`[NPC Generator] Setting loaded: ${input.setting.title}`);
    } catch (error: any) {
      console.error(`[NPC Generator] ERROR: Failed to load setting document: ${error.message}`);
      process.exit(1);
    }
  }

  // Generate the NPC
  console.log('\n[NPC Generator] Generating NPC...\n');

  const agent = new EnemyGeneratorAgent();
  const result = await agent.generate(input);

  // Note: Slug disambiguation is handled by EnemyGeneratorAgent internally
  // The agent already checks for existing slugs and appends suffixes as needed

  // Generate CR documentation (non-blocking)
  let crDocPath: string | null = null;
  try {
    console.log('[CR Documentation] Generating CR documentation...');

    // Build CR documentation object
    const crDoc: CRDocumentation = {
      npcName: result.statBlock.name,
      slug: result.slug,
      version: result.version,
      assignedCR: result.statBlock.challengeRating,
      calculationMethod: input.targetCR !== undefined ? 'direct-cr' : 'party-based',
      inputParameters: input.targetCR !== undefined
        ? { specifiedCR: input.targetCR }
        : {
            partySize: input.partyProfile!.size,
            partyLevel: input.partyProfile!.averageLevel,
            difficulty: input.partyProfile!.difficulty,
            calculatedCR: result.challengeRating.targetCR,
          },
      abilityBreakdown: extractAbilityBreakdown(result.statBlock),
      defensiveCR: result.challengeRating.defensiveCR,
      offensiveCR: result.challengeRating.offensiveCR,
      crVariance: Math.abs(result.challengeRating.defensiveCR - result.challengeRating.offensiveCR),
      generatedAt: new Date().toISOString(),
    };

    crDocPath = await generateCRDocumentation(crDoc);

    // Update metadata to include CR documentation path
    const metadataPath = join('sources', 'enemies', result.slug, 'metadata.json');
    if (existsSync(metadataPath)) {
      const metadata: EnemyMetadata = JSON.parse(readFileSync(metadataPath, 'utf-8'));
      const versionEntry = metadata.versions.find(v => v.version === result.version);
      if (versionEntry) {
        versionEntry.crDocumentationPath = crDocPath;
        writeFileSync(metadataPath, JSON.stringify(metadata, null, 2), 'utf-8');
      }
    }

  } catch (error: any) {
    console.warn(`[CR Documentation] WARNING: Failed to generate CR documentation: ${error.message}`);
    console.warn('[CR Documentation] NPC was created successfully, but CR documentation is missing');
    // Non-blocking error - continue with exit code 3 at the end
  }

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
  if (crDocPath) {
    console.log(`CR Documentation: ${crDocPath}`);
  }
  console.log(`Latest Link: sources/enemies/${result.slug}/${result.slug}-latest.md`);
  console.log(`Metadata: sources/enemies/${result.slug}/metadata.json`);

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
  console.log(`Defensive CR: ${result.challengeRating.defensiveCR} (HP: ${result.challengeRating.breakdown.actualHP}, AC: ${result.statBlock.armorClass})`);
  console.log(`Offensive CR: ${result.challengeRating.offensiveCR} (DPR: ${result.challengeRating.breakdown.actualDamagePerRound}, Attack: ${result.challengeRating.breakdown.actualAttackBonus})`);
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

  // Exit with code 3 if CR documentation generation failed (partial success)
  process.exit(crDocPath === null ? 3 : 0);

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
