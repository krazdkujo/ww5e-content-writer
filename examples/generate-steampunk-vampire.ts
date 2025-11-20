// Generate a steampunk-themed vampire CR 2 with custom themed abilities

import { EnemyGeneratorAgent } from '../src/agents/enemyGenerator.js';
import type { EnemyTemplate } from '../src/models/EnemyTemplate.js';
import * as fs from 'fs';
import * as path from 'path';

interface GenerationReport {
  timestamp: string;
  targetCR: number;
  thoughtProcess: string[];
  toolsUsed: Array<{
    tool: string;
    purpose: string;
    result: string;
  }>;
  output: {
    name: string;
    cr: number;
    hp: number;
    ac: number;
    abilities: string[];
    warnings: Array<{
      severity: string;
      message: string;
    }>;
    filePath: string;
    fullStatBlock: string;
  };
}

async function generateSteampunkVampire() {
  console.log('='.repeat(80));
  console.log('STEAMPUNK VAMPIRE GENERATOR');
  console.log('='.repeat(80));
  console.log();

  const report: GenerationReport = {
    timestamp: new Date().toISOString(),
    targetCR: 2,
    thoughtProcess: [],
    toolsUsed: [],
    output: {
      name: '',
      cr: 0,
      hp: 0,
      ac: 0,
      abilities: [],
      warnings: [],
      filePath: '',
      fullStatBlock: '',
    },
  };

  // Thought process
  report.thoughtProcess.push(
    'Step 1: Define steampunk vampire theme',
    '  - Undead creature type (vampire)',
    '  - Medium size (humanoid-based)',
    '  - Chaotic evil alignment (vampire nature)',
    '  - Necrotic and fire damage types (steampunk tech + vampire)',
    '  - Flying speed (bat-like mechanical wings)',
    '  - Darkvision (vampire trait)'
  );

  report.thoughtProcess.push(
    'Step 2: Design themed custom abilities',
    '  - Steam Drain: Melee attack that drains vitality through steam-powered mechanisms',
    '  - Cogwork Regeneration: Steampunk twist on vampire regeneration',
    '  - Mechanical Mist Form: Transform into cloud of steam/mist',
    '  - Sunlight Hypersensitivity: Classic vampire weakness'
  );

  report.thoughtProcess.push(
    'Step 3: Configure resistances and vulnerabilities',
    '  - Resistance to necrotic (undead nature)',
    '  - Resistance to bludgeoning/piercing/slashing from nonmagical attacks',
    '  - Vulnerabilities: none (steam mechanisms compensate for some weaknesses)'
  );

  // Create template
  const steampunkVampireTemplate: EnemyTemplate = {
    name: 'Steambound Vampire',
    creatureType: 'undead',
    size: 'Medium',
    alignment: 'chaotic evil',
    campaignSetting: 'Steampunk Gothic',
    flavorText: 'A vampire augmented with steam-powered mechanical enhancements, blending undead necromancy with industrial revolution technology.',

    // Damage types
    damageTypes: ['necrotic', 'fire'],
    damageResistances: ['necrotic', 'bludgeoning, piercing, and slashing from nonmagical attacks'],

    // Movement
    movementSpeed: 30,
    flySpeed: 30,
    hover: false,

    // Senses and languages
    senses: ['darkvision 60 ft.', 'passive Perception 13'],
    languages: ['Common', 'the languages it knew in life'],

    // Combat role
    combatRole: 'striker',

    // Custom abilities
    customAbilities: [
      {
        name: 'Steam Drain',
        description: '*Melee Weapon Attack:* +4 to hit, reach 5 ft., one target. *Hit:* 6 (1d6 + 3) necrotic damage plus 3 (1d6) fire damage from superheated steam. The target\'s hit point maximum is reduced by an amount equal to the necrotic damage taken, and the vampire regains hit points equal to that amount. The reduction lasts until the target finishes a long rest.',
        actionType: 'action',
      },
      {
        name: 'Cogwork Regeneration',
        description: 'The vampire regains 5 hit points at the start of its turn if it has at least 1 hit point and isn\'t in sunlight. If the vampire takes radiant damage, this trait doesn\'t function at the start of the vampire\'s next turn. The steam-powered mechanisms within its body automatically repair damage.',
        actionType: 'trait',
      },
      {
        name: 'Mechanical Mist Form',
        description: 'As a bonus action, the vampire can transform into a cloud of steam and mist. While in mist form, the vampire can\'t take any actions, speak, or manipulate objects. It is weightless, has a flying speed of 20 feet, can hover, and can enter a hostile creature\'s space and stop there. In addition, if air can pass through a space, the mist can do so without squeezing, but it can\'t pass through water. It has advantage on Strength, Dexterity, and Constitution saving throws, and it is immune to all nonmagical damage. The vampire can revert to its true form as a bonus action.',
        actionType: 'action',
      },
      {
        name: 'Sunlight Hypersensitivity',
        description: 'The vampire takes 20 radiant damage when it starts its turn in sunlight. While in sunlight, it has disadvantage on attack rolls and ability checks. The steam mechanisms overheat and malfunction in direct sunlight.',
        actionType: 'trait',
      },
      {
        name: 'Spider Climb',
        description: 'The vampire can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check, using magnetic grips in its mechanical limbs.',
        actionType: 'trait',
      },
    ],
  };

  console.log('Generating Steambound Vampire (CR 2)...\n');

  // Generate the enemy
  const agent = new EnemyGeneratorAgent();

  report.toolsUsed.push({
    tool: 'EnemyGeneratorAgent',
    purpose: 'Orchestrate enemy generation with template',
    result: 'Initialized agent for generation',
  });

  const result = await agent.generate({
    targetCR: 2,
    template: steampunkVampireTemplate,
  });

  report.toolsUsed.push({
    tool: 'themeResolver',
    purpose: 'Resolve theme cascading (template → settings → fallback)',
    result: 'Applied steampunk theme with undead type, striker role',
  });

  report.toolsUsed.push({
    tool: 'statBlockGenerator',
    purpose: 'Generate base stats (HP, AC, ability scores) for CR 2',
    result: `Generated HP: ${result.statBlock.hitPoints}, AC: ${result.statBlock.armorClass}`,
  });

  report.toolsUsed.push({
    tool: 'balanceValidator',
    purpose: 'Validate custom abilities against CR 2 balance rules',
    result: `Found ${result.metadata.warningCount} balance warnings`,
  });

  report.toolsUsed.push({
    tool: 'crCalculator',
    purpose: 'Calculate actual CR from generated stats',
    result: `Offensive CR: ${result.challengeRating.offensiveCR}, Defensive CR: ${result.challengeRating.defensiveCR}, Final CR: ${result.challengeRating.finalCR}`,
  });

  report.toolsUsed.push({
    tool: 'markdownFormatter',
    purpose: 'Format stat block in D&D 5E standard markdown',
    result: 'Generated formatted stat block with embedded warnings',
  });

  report.toolsUsed.push({
    tool: 'versionHistory',
    purpose: 'Save enemy to version-controlled storage',
    result: `Saved to: ${result.filePath}`,
  });

  // Populate output
  report.output.name = result.statBlock.name;
  report.output.cr = result.statBlock.challengeRating;
  report.output.hp = result.statBlock.hitPoints;
  report.output.ac = result.statBlock.armorClass;
  report.output.abilities = [
    ...result.statBlock.traits.map(t => t.name),
    ...result.statBlock.actions.map(a => a.name),
  ];
  report.output.warnings = result.statBlock.balanceWarnings.map(w => ({
    severity: w.severity,
    message: w.message,
  }));
  report.output.filePath = result.filePath;
  report.output.fullStatBlock = fs.readFileSync(result.filePath, 'utf-8');

  // Display results
  console.log('='.repeat(80));
  console.log('GENERATION COMPLETE');
  console.log('='.repeat(80));
  console.log();
  console.log(`Name: ${result.statBlock.name}`);
  console.log(`CR: ${result.statBlock.challengeRating} (Target: 2)`);
  console.log(`HP: ${result.statBlock.hitPoints} (${result.statBlock.hitDice})`);
  console.log(`AC: ${result.statBlock.armorClass}`);
  console.log(`Type: ${result.statBlock.size} ${result.statBlock.type}, ${result.statBlock.alignment}`);
  console.log();

  console.log('Abilities:');
  result.statBlock.traits.forEach(trait => {
    console.log(`  - ${trait.name} (trait)${trait.isCustom ? ' [CUSTOM]' : ''}`);
  });
  result.statBlock.actions.forEach(action => {
    console.log(`  - ${action.name} (action)${action.isCustom ? ' [CUSTOM]' : ''}`);
  });
  console.log();

  console.log('Damage Types:');
  console.log(`  - Primary: necrotic, fire`);
  if (result.statBlock.damageResistances) {
    console.log(`  - Resistances: ${result.statBlock.damageResistances.join(', ')}`);
  }
  console.log();

  if (result.metadata.warningCount > 0) {
    console.log('Balance Warnings:');
    result.statBlock.balanceWarnings.forEach(warning => {
      console.log(`  [${warning.severity.toUpperCase()}] ${warning.abilityName}: ${warning.message}`);
      if (warning.suggestion) {
        console.log(`    Suggestion: ${warning.suggestion}`);
      }
    });
    console.log();
  } else {
    console.log('No balance warnings - abilities are appropriate for CR 2');
    console.log();
  }

  console.log(`File saved to: ${result.filePath}`);
  console.log(`Version: ${result.version}`);
  console.log(`Generation time: ${result.metadata.generationTimeMs}ms`);
  console.log();

  // Save report
  const reportPath = path.join(path.dirname(result.filePath), 'generation-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf-8');
  console.log(`Generation report saved to: ${reportPath}`);
  console.log();

  console.log('='.repeat(80));
  console.log('FULL STAT BLOCK');
  console.log('='.repeat(80));
  console.log();
  console.log(report.output.fullStatBlock);

  return report;
}

// Run the generation
generateSteampunkVampire().catch(console.error);
