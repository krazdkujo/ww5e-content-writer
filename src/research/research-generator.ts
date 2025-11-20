/**
 * Research Document Generator
 * Per data-model.md: Parse cached entity, extract mechanics/lore, write research.md
 */

import { promises as fs } from 'fs';
import { resolve } from 'path';
import { SourceMetadata } from '../schemas/metadata-schema.js';

/**
 * Generate research document from cached entity
 * Per contracts/research-agent.md: Output research.md with citations
 *
 * @param entityName - Entity name
 * @param category - Entity category
 * @param data - Entity data
 * @param metadata - Entity metadata
 * @param outputPath - Path to write research.md (defaults to cwd)
 * @returns Path to generated research.md
 */
export async function generateResearchDocument(
  entityName: string,
  category: string,
  data: any,
  metadata: SourceMetadata,
  outputPath?: string
): Promise<string> {
  const outputFile = outputPath || resolve(process.cwd(), `${entityName}-research.md`);

  console.log(`[Research Generator] Generating research document...`);

  // Extract mechanics based on entity type
  const mechanics = extractMechanics(category, data);
  const lore = extractLore(category, data);
  const variants = extractVariants(category, data);
  const crossReferences = extractCrossReferences(category, data);

  // Format citation path (relative to project root)
  const citationPath = `/sources/5etools/${category}/${entityName}.json`;

  // Generate markdown content using template
  const content = `# Research: ${data.name || entityName}

**Topic**: ${entityName}
**Date**: ${new Date().toISOString().split('T')[0]}
**Agent**: /dnd.research

## Sources

- Source: ${citationPath}
- Fetched: ${metadata.fetchTimestamp}
- Schema Version: ${metadata.schemaVersion}
- Fetch Method: ${metadata.fetchMethod}

## Mechanics Summary

${mechanics}

## Lore Summary

${lore}

## Variants

${variants}

## Cross-References

${crossReferences}
`;

  await fs.writeFile(outputFile, content, 'utf-8');
  console.log(`[Research Generator] Research document written: ${outputFile}`);

  return outputFile;
}

/**
 * Extract mechanical details based on entity type
 */
function extractMechanics(category: string, data: any): string {
  if (category === 'monsters') {
    return extractMonsterMechanics(data);
  } else if (category === 'spells') {
    return extractSpellMechanics(data);
  } else if (category === 'items') {
    return extractItemMechanics(data);
  }
  return 'No mechanical data available.';
}

/**
 * Extract monster mechanics
 */
function extractMonsterMechanics(data: any): string {
  const lines: string[] = [];

  lines.push(`**Size/Type**: ${data.size || 'Unknown'} ${formatType(data.type)}`);

  // AC
  if (data.ac) {
    const acValue = Array.isArray(data.ac)
      ? data.ac.map((a: any) => (typeof a === 'number' ? a : `${a.ac} (${a.from?.join(', ')})`)).join(', ')
      : data.ac;
    lines.push(`**Armor Class**: ${acValue}`);
  }

  // HP
  if (data.hp) {
    const hpStr = data.hp.average
      ? `${data.hp.average} (${data.hp.formula || 'N/A'})`
      : data.hp.special || 'N/A';
    lines.push(`**Hit Points**: ${hpStr}`);
  }

  // Speed
  if (data.speed) {
    const speeds = Object.entries(data.speed)
      .map(([type, value]) => `${type} ${value}`)
      .join(', ');
    lines.push(`**Speed**: ${speeds}`);
  }

  // Ability Scores
  if (data.str !== undefined) {
    lines.push('');
    lines.push('**Ability Scores**:');
    lines.push(`- STR: ${data.str} (${abilityModifier(data.str)})`);
    lines.push(`- DEX: ${data.dex} (${abilityModifier(data.dex)})`);
    lines.push(`- CON: ${data.con} (${abilityModifier(data.con)})`);
    lines.push(`- INT: ${data.int} (${abilityModifier(data.int)})`);
    lines.push(`- WIS: ${data.wis} (${abilityModifier(data.wis)})`);
    lines.push(`- CHA: ${data.cha} (${abilityModifier(data.cha)})`);
  }

  // CR and Passive Perception
  if (data.cr !== undefined) {
    lines.push('');
    lines.push(`**Challenge Rating**: ${data.cr}`);
  }
  if (data.passive !== undefined) {
    lines.push(`**Passive Perception**: ${data.passive}`);
  }

  // Traits
  if (data.trait && data.trait.length > 0) {
    lines.push('');
    lines.push('**Traits**:');
    data.trait.forEach((t: any) => {
      lines.push(`- **${t.name}**: ${t.entries?.join(' ') || 'See source'}`);
    });
  }

  // Actions
  if (data.action && data.action.length > 0) {
    lines.push('');
    lines.push('**Actions**:');
    data.action.forEach((a: any) => {
      lines.push(`- **${a.name}**: ${a.entries?.join(' ') || 'See source'}`);
    });
  }

  // Legendary Actions
  if (data.legendary && data.legendary.length > 0) {
    lines.push('');
    lines.push('**Legendary Actions**:');
    data.legendary.forEach((l: any) => {
      lines.push(`- **${l.name}**: ${l.entries?.join(' ') || 'See source'}`);
    });
  }

  return lines.join('\n');
}

/**
 * Extract spell mechanics
 */
function extractSpellMechanics(data: any): string {
  const lines: string[] = [];

  lines.push(`**Level**: ${data.level} (${formatSchool(data.school)})`);
  lines.push(`**Casting Time**: ${formatTime(data.time)}`);
  lines.push(`**Range**: ${formatRange(data.range)}`);
  lines.push(`**Components**: ${formatComponents(data.components)}`);
  lines.push(`**Duration**: ${formatDuration(data.duration)}`);

  if (data.entries && data.entries.length > 0) {
    lines.push('');
    lines.push('**Description**:');
    data.entries.forEach((entry: string) => lines.push(entry));
  }

  return lines.join('\n');
}

/**
 * Extract item mechanics
 */
function extractItemMechanics(data: any): string {
  const lines: string[] = [];

  lines.push(`**Type**: ${data.type || 'Unknown'}`);
  lines.push(`**Rarity**: ${data.rarity || 'Unknown'}`);
  if (data.weight) lines.push(`**Weight**: ${data.weight} lbs`);
  if (data.value) lines.push(`**Value**: ${data.value} cp`);

  if (data.entries && data.entries.length > 0) {
    lines.push('');
    lines.push('**Description**:');
    data.entries.forEach((entry: string) => lines.push(entry));
  }

  return lines.join('\n');
}

/**
 * Extract lore/flavor text
 */
function extractLore(category: string, data: any): string {
  // For now, minimal lore extraction
  // Full implementation would parse entries for lore vs mechanics
  return `See source document for complete lore and background information.`;
}

/**
 * Extract related variants
 */
function extractVariants(category: string, data: any): string {
  if (data._copy) {
    return `This entity is based on: ${data._copy.name} (${data._copy.source})`;
  }
  return 'No known variants.';
}

/**
 * Extract cross-references to other entities
 */
function extractCrossReferences(category: string, data: any): string {
  const refs: string[] = [];

  // Extract spell references from monster traits/actions
  if (category === 'monsters') {
    const allText = JSON.stringify(data);
    const spellMatches = allText.match(/\{@spell ([^}]+)\}/g);
    if (spellMatches) {
      spellMatches.forEach(match => {
        const spell = match.replace('{@spell ', '').replace('}', '');
        if (!refs.includes(spell)) refs.push(`- Spell: ${spell}`);
      });
    }
  }

  return refs.length > 0 ? refs.join('\n') : 'No cross-references found.';
}

// Helper functions

function formatType(type: any): string {
  if (typeof type === 'string') return type;
  if (type.type) {
    const tags = type.tags ? ` (${type.tags.join(', ')})` : '';
    return `${type.type}${tags}`;
  }
  return 'Unknown';
}

function abilityModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

function formatSchool(school: string): string {
  const schools: Record<string, string> = {
    A: 'Abjuration',
    C: 'Conjuration',
    D: 'Divination',
    E: 'Enchantment',
    I: 'Illusion',
    N: 'Necromancy',
    T: 'Transmutation',
    V: 'Evocation',
  };
  return schools[school] || school;
}

function formatTime(time: any[]): string {
  if (!time || time.length === 0) return 'Unknown';
  return time.map(t => `${t.number} ${t.unit}`).join(', ');
}

function formatRange(range: any): string {
  if (!range) return 'Unknown';
  if (range.distance) {
    return `${range.type} ${range.distance.amount} ${range.distance.type}`;
  }
  return range.type || 'Unknown';
}

function formatComponents(components: any): string {
  if (!components) return 'None';
  const parts: string[] = [];
  if (components.v) parts.push('V');
  if (components.s) parts.push('S');
  if (components.m) {
    const material = typeof components.m === 'string' ? components.m : components.m.text;
    parts.push(`M (${material})`);
  }
  return parts.join(', ');
}

function formatDuration(duration: any[]): string {
  if (!duration || duration.length === 0) return 'Unknown';
  return duration.map(d => {
    if (d.duration) {
      return `${d.type} ${d.duration.amount} ${d.duration.type}`;
    }
    return d.type;
  }).join(', ');
}
