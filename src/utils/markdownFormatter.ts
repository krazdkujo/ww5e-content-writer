// T024: Markdown formatter for D&D 5E stat block format

import type { EnemyStatBlock, MovementSpeeds, AbilityScores } from '../models/EnemyStatBlock.js';
import { formatAbilityScore } from '../models/EnemyStatBlock.js';

function formatSpeeds(speeds: MovementSpeeds): string {
  const parts: string[] = [];

  parts.push(`${speeds.walk} ft.`);

  if (speeds.fly) {
    parts.push(`fly ${speeds.fly} ft.${speeds.hover ? ' (hover)' : ''}`);
  }
  if (speeds.swim) {
    parts.push(`swim ${speeds.swim} ft.`);
  }
  if (speeds.burrow) {
    parts.push(`burrow ${speeds.burrow} ft.`);
  }
  if (speeds.climb) {
    parts.push(`climb ${speeds.climb} ft.`);
  }

  return parts.join(', ');
}

function formatAbilityTable(scores: AbilityScores): string {
  return `| STR | DEX | CON | INT | WIS | CHA |
|:---:|:---:|:---:|:---:|:---:|:---:|
| ${formatAbilityScore(scores.strength)} | ${formatAbilityScore(scores.dexterity)} | ${formatAbilityScore(scores.constitution)} | ${formatAbilityScore(scores.intelligence)} | ${formatAbilityScore(scores.wisdom)} | ${formatAbilityScore(scores.charisma)} |`;
}

function formatDefenses(enemy: EnemyStatBlock): string {
  const lines: string[] = [];

  if (enemy.savingThrows) {
    const saves = Object.entries(enemy.savingThrows)
      .map(([ability, bonus]) => `${ability.substring(0, 3).toUpperCase()} +${bonus}`)
      .join(', ');
    if (saves) {
      lines.push(`**Saving Throws** ${saves}`);
    }
  }

  if (enemy.skills) {
    const skills = Object.entries(enemy.skills)
      .map(([skill, bonus]) => `${skill} +${bonus}`)
      .join(', ');
    if (skills) {
      lines.push(`**Skills** ${skills}`);
    }
  }

  if (enemy.damageResistances && enemy.damageResistances.length > 0) {
    lines.push(`**Damage Resistances** ${enemy.damageResistances.join(', ')}`);
  }

  if (enemy.damageImmunities && enemy.damageImmunities.length > 0) {
    lines.push(`**Damage Immunities** ${enemy.damageImmunities.join(', ')}`);
  }

  if (enemy.damageVulnerabilities && enemy.damageVulnerabilities.length > 0) {
    lines.push(`**Damage Vulnerabilities** ${enemy.damageVulnerabilities.join(', ')}`);
  }

  if (enemy.conditionImmunities && enemy.conditionImmunities.length > 0) {
    lines.push(`**Condition Immunities** ${enemy.conditionImmunities.join(', ')}`);
  }

  return lines.join('\n');
}

function formatTraits(traits: Array<{ name: string; description: string; warningIndex?: number }>, warnings: Array<{ message: string; suggestion?: string }>): string {
  return traits
    .map(trait => {
      let formatted = `***${trait.name}.*** ${trait.description}`;

      // Add warning as HTML comment if present
      if (trait.warningIndex !== undefined && warnings[trait.warningIndex]) {
        const warning = warnings[trait.warningIndex];
        formatted = `<!-- BALANCE WARNING: ${warning.message}${warning.suggestion ? `\n     Suggestion: ${warning.suggestion}` : ''} -->\n${formatted}`;
      }

      return formatted;
    })
    .join('\n\n');
}

function formatActions(actions: Array<{ name: string; description: string; warningIndex?: number }>, warnings: Array<{ message: string; suggestion?: string }>): string {
  return actions
    .map(action => {
      let formatted = `***${action.name}.*** ${action.description}`;

      // Add warning as HTML comment if present
      if (action.warningIndex !== undefined && warnings[action.warningIndex]) {
        const warning = warnings[action.warningIndex];
        formatted = `<!-- BALANCE WARNING: ${warning.message}${warning.suggestion ? `\n     Suggestion: ${warning.suggestion}` : ''} -->\n${formatted}`;
      }

      return formatted;
    })
    .join('\n\n');
}

export function formatStatBlock(enemy: EnemyStatBlock): string {
  const sections: string[] = [];

  // Header
  sections.push(`# ${enemy.name}`);
  sections.push('');
  sections.push(`*${enemy.size} ${enemy.type}, ${enemy.alignment}*`);
  sections.push('');
  sections.push('---');
  sections.push('');

  // Basic stats
  sections.push(`**Armor Class** ${enemy.armorClass}${enemy.acSource ? ` (${enemy.acSource})` : ''}`);
  sections.push(`**Hit Points** ${enemy.hitPoints} (${enemy.hitDice})`);
  sections.push(`**Speed** ${formatSpeeds(enemy.speed)}`);
  sections.push('');
  sections.push('---');
  sections.push('');

  // Ability scores
  sections.push(formatAbilityTable(enemy.abilityScores));
  sections.push('');
  sections.push('---');
  sections.push('');

  // Defenses
  const defenses = formatDefenses(enemy);
  if (defenses) {
    sections.push(defenses);
  }

  // Senses and languages
  sections.push(`**Senses** ${enemy.senses.join(', ')}`);
  sections.push(`**Languages** ${enemy.languages.join(', ')}`);
  sections.push(`**Challenge** ${enemy.challengeRating} (${enemy.experiencePoints.toLocaleString()} XP)`);
  sections.push('');
  sections.push('---');
  sections.push('');

  // Traits
  if (enemy.traits.length > 0) {
    sections.push(formatTraits(enemy.traits, enemy.balanceWarnings));
    sections.push('');
  }

  // Actions
  sections.push('## Actions');
  sections.push('');
  sections.push(formatActions(enemy.actions, enemy.balanceWarnings));
  sections.push('');

  // Reactions
  if (enemy.reactions && enemy.reactions.length > 0) {
    sections.push('## Reactions');
    sections.push('');
    sections.push(formatActions(enemy.reactions, enemy.balanceWarnings));
    sections.push('');
  }

  // Legendary Actions
  if (enemy.legendaryActions) {
    sections.push('## Legendary Actions');
    sections.push('');
    sections.push(enemy.legendaryActions.description);
    sections.push('');
    sections.push(formatActions(enemy.legendaryActions.actions, enemy.balanceWarnings));
    sections.push('');
  }

  // Source citation
  sections.push('---');
  sections.push('');
  sections.push(`*${enemy.source}*`);

  return sections.join('\n');
}
