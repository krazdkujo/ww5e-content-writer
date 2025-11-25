/**
 * Stat Block Resolver Service
 * Resolves enemy stat blocks from cache or generates new ones via EnemyGeneratorAgent
 */

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { EnemyGeneratorAgent } from '../agents/enemyGenerator.js';
import { generateSlug } from '../utils/slugGenerator.js';
import type { EnemyStatBlockRef } from '../models/SessionFolder.js';
import type { NamedEntity } from '../models/NamedEntity.js';

/** Directory containing cached 5e.tools monster data */
const CACHE_DIR = 'sources/5etools/monsters';

/**
 * T014: Resolve stat blocks for a list of named entities
 * @param entities - Array of named entities from combat encounters
 * @param partyLevel - Party level for CR estimation
 * @returns Map of entity names to their stat block references
 */
export async function resolveStatBlocks(
  entities: NamedEntity[],
  partyLevel: number
): Promise<Map<string, EnemyStatBlockRef>> {
  const results = new Map<string, EnemyStatBlockRef>();
  const seenNames = new Set<string>();

  for (const entity of entities) {
    // Skip duplicates
    if (seenNames.has(entity.name)) continue;
    seenNames.add(entity.name);

    const slug = generateSlug(entity.name);

    // T015: Check cache first
    const cachePath = join(CACHE_DIR, `${slug}.json`);

    if (existsSync(cachePath)) {
      // Use cached stat block
      try {
        const cached = JSON.parse(readFileSync(cachePath, 'utf-8'));
        results.set(entity.name, {
          name: entity.name,
          slug,
          relativePath: `enemies/${slug}.md`,
          absolutePath: '', // Set during write
          cr: cached.cr || estimateCR(entity.role, partyLevel),
          source: 'cache',
        });
      } catch {
        // If cache read fails, fall through to generation
        const cr = estimateCR(entity.role, partyLevel);
        results.set(entity.name, {
          name: entity.name,
          slug,
          relativePath: `enemies/${slug}.md`,
          absolutePath: '',
          cr,
          source: 'generated',
        });
      }
    } else {
      // T016: Estimate CR and mark for generation
      const cr = estimateCR(entity.role, partyLevel);
      results.set(entity.name, {
        name: entity.name,
        slug,
        relativePath: `enemies/${slug}.md`,
        absolutePath: '',
        cr,
        source: 'generated',
      });
    }
  }

  return results;
}

/**
 * T016: Estimate CR based on entity role and party level
 * @param role - The entity's role (boss, elite, standard, minion, leader)
 * @param partyLevel - The party's average level
 * @returns Estimated challenge rating
 */
export function estimateCR(role: string, partyLevel: number): number {
  const roleMultipliers: Record<string, number> = {
    'boss': 1.5,
    'elite': 1.0,
    'leader': 1.0,
    'standard': 0.5,
    'minion': 0.25,
  };
  const multiplier = roleMultipliers[role] || 0.5;
  return Math.max(0, Math.floor(partyLevel * multiplier));
}

/**
 * T017: Generate a stat block using EnemyGeneratorAgent
 * @param name - Name of the creature
 * @param cr - Target challenge rating
 * @returns Markdown-formatted stat block content
 */
export async function generateStatBlock(
  name: string,
  cr: number
): Promise<string> {
  const startTime = Date.now();

  const agent = new EnemyGeneratorAgent();
  const result = await agent.generate({
    targetCR: cr,
    template: { name, theme: name },
  });

  // Return the stat block formatted as markdown
  return formatStatBlockMarkdown(result.statBlock, Date.now() - startTime);
}

/**
 * Format a stat block object as markdown
 * @param statBlock - The stat block data
 * @param generationTimeMs - Time taken to generate (for metadata)
 * @returns Markdown-formatted stat block
 */
function formatStatBlockMarkdown(statBlock: any, generationTimeMs?: number): string {
  const lines: string[] = [];

  lines.push(`# ${statBlock.name}`);
  lines.push('');
  lines.push(`*${statBlock.size} ${statBlock.type}${statBlock.alignment ? `, ${statBlock.alignment}` : ''}*`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(`**Armor Class** ${statBlock.armorClass}`);
  lines.push(`**Hit Points** ${statBlock.hitPoints}`);
  lines.push(`**Speed** ${statBlock.speed || '30 ft.'}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // Ability scores
  if (statBlock.abilities) {
    lines.push('| STR | DEX | CON | INT | WIS | CHA |');
    lines.push('|:---:|:---:|:---:|:---:|:---:|:---:|');
    const abilities = statBlock.abilities;
    const formatAbility = (score: number) => {
      const mod = Math.floor((score - 10) / 2);
      const sign = mod >= 0 ? '+' : '';
      return `${score} (${sign}${mod})`;
    };
    lines.push(`| ${formatAbility(abilities.str || 10)} | ${formatAbility(abilities.dex || 10)} | ${formatAbility(abilities.con || 10)} | ${formatAbility(abilities.int || 10)} | ${formatAbility(abilities.wis || 10)} | ${formatAbility(abilities.cha || 10)} |`);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  // Challenge Rating
  lines.push(`**Challenge** ${statBlock.challengeRating} (${getXPForCR(statBlock.challengeRating)} XP)`);
  lines.push('');

  // Traits
  if (statBlock.traits && statBlock.traits.length > 0) {
    lines.push('---');
    lines.push('');
    for (const trait of statBlock.traits) {
      lines.push(`***${trait.name}.*** ${trait.description}`);
      lines.push('');
    }
  }

  // Actions
  if (statBlock.actions && statBlock.actions.length > 0) {
    lines.push('## Actions');
    lines.push('');
    for (const action of statBlock.actions) {
      lines.push(`***${action.name}.*** ${action.description}`);
      lines.push('');
    }
  }

  // Legendary Actions
  if (statBlock.legendaryActions && statBlock.legendaryActions.actions?.length > 0) {
    lines.push('## Legendary Actions');
    lines.push('');
    lines.push(`The ${statBlock.name.toLowerCase()} can take ${statBlock.legendaryActions.count || 3} legendary actions, choosing from the options below.`);
    lines.push('');
    for (const action of statBlock.legendaryActions.actions) {
      lines.push(`***${action.name}.*** ${action.description}`);
      lines.push('');
    }
  }

  // Generation metadata
  if (generationTimeMs !== undefined) {
    lines.push('---');
    lines.push('');
    lines.push(`*Generated in ${generationTimeMs}ms*`);
  }

  return lines.join('\n');
}

/**
 * T018: Format a cached stat block from JSON data
 * @param name - Creature name
 * @param cr - Challenge rating
 * @param cachedData - Optional cached JSON data
 * @returns Markdown-formatted stat block
 */
export function formatCachedStatBlock(name: string, cr: number, cachedData?: any): string {
  if (cachedData) {
    return formatStatBlockMarkdown(cachedData);
  }

  // Fallback for when we have no data
  const lines: string[] = [];
  lines.push(`# ${name}`);
  lines.push('');
  lines.push(`*Medium creature*`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(`**Challenge** ${cr}`);
  lines.push('');
  lines.push('*Stat block from cache - see sources/5etools/monsters/ for full data*');

  return lines.join('\n');
}

/**
 * Get XP value for a given CR
 */
function getXPForCR(cr: number): string {
  const xpByCR: Record<number, number> = {
    0: 10, 0.125: 25, 0.25: 50, 0.5: 100,
    1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800,
    6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900,
    11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000,
    16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000,
    21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000,
    26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000,
  };
  return (xpByCR[cr] || 0).toLocaleString();
}
