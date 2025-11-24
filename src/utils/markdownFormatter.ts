// T024: Markdown formatter for D&D 5E stat block format
// T015: Extended to support flavor sections (appearance, behavior, personality)

import type { EnemyStatBlock, MovementSpeeds, AbilityScores } from '../models/EnemyStatBlock.js';
import { formatAbilityScore } from '../models/EnemyStatBlock.js';
import type { FlavorElements } from '../models/FlavorElements.js';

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

/**
 * T015: Format flavor sections for markdown output
 *
 * Flavor sections appear ABOVE the stat block separator line,
 * providing narrative context before mechanical details.
 */
function formatFlavorSections(flavor: FlavorElements): string {
  const sections: string[] = [];

  if (flavor.appearance) {
    sections.push('## Appearance');
    sections.push('');
    sections.push(flavor.appearance);
    sections.push('');
  }

  if (flavor.behavior) {
    sections.push('## Behavior');
    sections.push('');
    sections.push(flavor.behavior);
    sections.push('');
  }

  if (flavor.personality) {
    sections.push('## Personality');
    sections.push('');
    sections.push(flavor.personality);
    sections.push('');
  }

  if (flavor.lairDescription) {
    sections.push('## Lair');
    sections.push('');
    sections.push(flavor.lairDescription);
    sections.push('');
  }

  return sections.join('\n');
}

export function formatStatBlock(enemy: EnemyStatBlock): string {
  const sections: string[] = [];

  // Header
  sections.push(`# ${enemy.name}`);
  sections.push('');
  sections.push(`*${enemy.size} ${enemy.type}, ${enemy.alignment}*`);
  sections.push('');

  // T015: Add flavor sections BEFORE stat block separator
  if (enemy.flavor) {
    sections.push(formatFlavorSections(enemy.flavor));
  }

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

// ============================================================================
// CR Documentation Formatting
// ============================================================================

import type {
  CRDocumentation,
  PartyParameters,
  DirectCRParameters,
  ReferenceCreature,
  AbilityContribution,
} from '../models/CRDocumentation.js';

export function formatCRDocumentation(crDoc: CRDocumentation): string {
  const sections = [
    formatCRHeader(crDoc),
    formatCRSummary(crDoc),
    formatInputParameters(crDoc),
    formatReferenceCreatures(crDoc),
    formatAbilityBreakdown(crDoc),
    formatCRCalculationDetails(crDoc),
    formatGenerationMetadata(crDoc),
  ];

  return sections.join('\n\n---\n\n');
}

function formatCRHeader(crDoc: CRDocumentation): string {
  return `# Challenge Rating Documentation: ${crDoc.npcName} (CR ${crDoc.assignedCR})

**Version**: v${crDoc.version}
**Generated**: ${crDoc.generatedAt}
**Calculation Method**: ${crDoc.calculationMethod === 'party-based' ? 'Party-Based' : 'Direct Specification'}`;
}

function formatCRSummary(crDoc: CRDocumentation): string {
  let summary = `## Summary

**Assigned CR**: ${crDoc.assignedCR}`;

  if (crDoc.defensiveCR !== undefined && crDoc.offensiveCR !== undefined) {
    summary += `
**Defensive CR**: ${crDoc.defensiveCR.toFixed(1)} (HP-based with AC adjustment)
**Offensive CR**: ${crDoc.offensiveCR.toFixed(1)} (DPR-based with attack bonus adjustment)`;
  }

  if (crDoc.crVariance !== undefined) {
    summary += `
**CR Variance**: ${crDoc.crVariance.toFixed(1)}`;

    if (crDoc.crVariance > 0.5) {
      summary += `

⚠️ **Warning**: CR variance exceeds 0.5, indicating potential balance concerns`;
    }
  }

  return summary;
}

function formatInputParameters(crDoc: CRDocumentation): string {
  const params = crDoc.inputParameters;

  if (crDoc.calculationMethod === 'party-based') {
    const partyParams = params as PartyParameters;
    return `## Input Parameters

### Party-Based CR Calculation

- **Party Size**: ${partyParams.partySize} players
- **Party Level**: ${partyParams.partyLevel}
- **Encounter Difficulty**: ${partyParams.difficulty}
- **Calculated CR**: ${partyParams.calculatedCR} (from XP threshold table)`;
  } else {
    const directParams = params as DirectCRParameters;
    return `## Input Parameters

### Direct CR Specification

- **Specified CR**: ${directParams.specifiedCR} (user-provided)`;
  }
}

function formatReferenceCreatures(crDoc: CRDocumentation): string {
  if (!crDoc.referenceCreatures || crDoc.referenceCreatures.length === 0) {
    return `## Reference Creatures

*No reference creatures provided for this CR*`;
  }

  let section = `## Reference Creatures`;

  for (const creature of crDoc.referenceCreatures) {
    section += `

### ${creature.name} (CR ${creature.cr})
- **Source**: ${creature.source}${creature.page ? ` p.${creature.page}` : ''}`;

    if (creature.type) {
      section += `
- **Type**: ${creature.type}`;
    }

    if (creature.role) {
      section += `
- **Role**: ${creature.role.charAt(0).toUpperCase() + creature.role.slice(1)}`;
    }
  }

  return section;
}

function formatAbilityBreakdown(crDoc: CRDocumentation): string {
  let section = `## Ability Breakdown`;

  for (const ability of crDoc.abilityBreakdown) {
    section += `

### ${ability.abilityName} (${ability.category.charAt(0).toUpperCase() + ability.category.slice(1)})
- **CR Impact**: ${ability.crImpact > 0 ? '+' : ''}${ability.crImpact}`;

    if (ability.isCustom && ability.customDetails) {
      const details = ability.customDetails;
      section += `
- **Based on**: ${details.sourceAbility} (${details.sourceBook}${details.sourcePage ? ` p.${details.sourcePage}` : ''})
- **Modifications**:`;

      for (const mod of details.modifications) {
        section += `
  - ${mod}`;
      }

      if (details.modificationExamples && details.modificationExamples.length > 0) {
        section += `
- **Summary**: ${details.modificationExamples.join(', ')}`;
      }
    }
  }

  return section;
}

function formatCRCalculationDetails(crDoc: CRDocumentation): string {
  if (crDoc.defensiveCR === undefined || crDoc.offensiveCR === undefined) {
    return `## CR Calculation Details

*CR calculation details not available for this NPC*`;
  }

  return `## CR Calculation Details

### Defensive CR Calculation
- **Defensive CR**: ${crDoc.defensiveCR.toFixed(1)}
- Based on HP, AC, and resistances/immunities

### Offensive CR Calculation
- **Offensive CR**: ${crDoc.offensiveCR.toFixed(1)}
- Based on damage per round (DPR) and attack bonus/save DC

### Final CR
- **Average**: (${crDoc.defensiveCR.toFixed(1)} + ${crDoc.offensiveCR.toFixed(1)}) / 2 = ${((crDoc.defensiveCR + crDoc.offensiveCR) / 2).toFixed(1)}
- **Assigned**: ${crDoc.assignedCR}`;
}

function formatGenerationMetadata(crDoc: CRDocumentation): string {
  return `## Generation Metadata

- **Generated At**: ${crDoc.generatedAt}
- **NPC Slug**: ${crDoc.slug}
- **Version**: ${crDoc.version}
- **Generator**: WW5E Content Writer`;
}
