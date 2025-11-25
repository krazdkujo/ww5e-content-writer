/**
 * DM Notes Generator Service
 * Generates DM-only notes document from session outline data
 */

import type { SessionOutline } from '../models/SessionOutline.js';
import type { DMNotesDocument, CharacterNote, Secret, PlotHook } from '../models/DMNotesDocument.js';

/**
 * T024: Generate a DM notes document from session outline
 * @param outline - The generated session outline
 * @returns Structured DM notes document
 */
export function generateDMNotesDocument(outline: SessionOutline): DMNotesDocument {
  return {
    sessionTitle: outline.title,
    settingBackground: extractSettingBackground(outline),
    characterNotes: extractCharacterNotes(outline),
    secrets: extractSecrets(outline),
    sessionManagement: {
      pacingAdvice: outline.dmNotes.pacingAdjustments,
      timingNotes: `Target duration: ${outline.parameters.duration}h. Actual estimate: ${outline.totalDurationMinutes}min.`,
    },
    contingencies: {
      alternativePaths: outline.dmNotes.alternativePaths,
      backupEncounters: outline.dmNotes.backupEncounters,
      failureRecovery: 'If players fail key objectives, consider partial success outcomes that still advance the story.',
    },
    futureConnections: generatePlotHooks(outline),
  };
}

/**
 * T025: Extract setting background from LocationOverview
 */
function extractSettingBackground(outline: SessionOutline): DMNotesDocument['settingBackground'] {
  const loc = outline.locationOverview;
  return {
    locationHistory: loc?.historyHint || 'No specific history established for this location.',
    atmosphere: loc?.atmosphere || 'Standard adventuring environment with appropriate tension for the session theme.',
    worldContext: `Session theme: ${outline.prompt}. Focus: ${outline.parameters.focus}. Party level: ${outline.parameters.partyLevel}.`,
  };
}

/**
 * T026: Extract character notes from encounter namedEntities
 */
function extractCharacterNotes(outline: SessionOutline): CharacterNote[] {
  const notes: CharacterNote[] = [];

  for (const encounter of outline.encounters) {
    if (encounter.namedEntities) {
      for (const entity of encounter.namedEntities) {
        notes.push({
          name: entity.name,
          role: entity.role,
          motivation: generateMotivation(entity.role, entity.category),
          appearsIn: encounter.sequence,
        });
      }
    }
  }

  return notes;
}

/**
 * T027: Generate motivation text based on entity role
 */
function generateMotivation(role: string, category: string): string {
  const motivations: Record<string, string> = {
    'boss': 'Seeks to complete their grand plan and will stop at nothing to eliminate interference. Has invested too much to back down.',
    'elite': 'Loyal to their leader and fights to protect their position within the hierarchy. Expects rewards for success.',
    'standard': 'Following orders from superiors. Primary concern is survival, but will fight if cornered or commanded.',
    'minion': 'Fearful of superiors and will flee if outmatched. Motivated by fear rather than loyalty.',
    'leader': 'Ambitious and calculating, always looking for advantage. May negotiate if the situation turns against them.',
  };

  const motivation = motivations[role] || 'Motivations unclear - DM should determine based on context.';

  // Add category flavor if applicable
  const categoryFlavor: Record<string, string> = {
    'undead': ' Driven by ancient grudges or dark compulsions.',
    'beast': ' Acting on instinct and territorial behavior.',
    'humanoid': '',
    'monstrosity': ' Predatory nature dominates all decisions.',
    'elemental': ' Embodies their element in thought and action.',
  };

  return motivation + (categoryFlavor[category] || '');
}

/**
 * T028: Extract secrets from environmental features
 */
function extractSecrets(outline: SessionOutline): Secret[] {
  const secrets: Secret[] = [];

  if (outline.locationOverview) {
    for (const feature of outline.locationOverview.environmentalFeatures) {
      if (feature.hasMechanicalEffect && feature.mechanicalNote) {
        secrets.push({
          content: feature.mechanicalNote,
          discoveryMethod: 'Investigation check or careful observation',
          dc: 15,
          location: feature.name,
        });
      }
    }

    // Add history-based secret if available
    if (outline.locationOverview.historyHint) {
      secrets.push({
        content: outline.locationOverview.historyHint,
        discoveryMethod: 'History check or talking to locals',
        dc: 12,
        location: 'General knowledge about the area',
      });
    }
  }

  // Add a session-wide secret
  secrets.push({
    content: 'The true scope of events here may have wider implications for the region.',
    discoveryMethod: 'Piecing together clues from multiple encounters',
    location: 'Throughout the session',
  });

  return secrets;
}

/**
 * T029: Generate plot hooks for future adventures
 */
function generatePlotHooks(outline: SessionOutline): PlotHook[] {
  const hooks: PlotHook[] = [];

  // Primary hook based on session theme
  hooks.push({
    description: `Unresolved threads from: ${outline.title}`,
    connection: 'Events from this session may have consequences that manifest in future adventures.',
    adventureType: 'Direct sequel or continuation',
  });

  // Add hooks based on encounter types
  const hasCombat = outline.encounterTypeCounts.combat > 0;
  const hasRoleplay = outline.encounterTypeCounts.roleplay > 0;

  if (hasCombat) {
    hooks.push({
      description: 'Defeated enemies may have allies who seek revenge',
      connection: 'Combat encounters created enemies who might return or send reinforcements.',
      adventureType: 'Revenge plot or escalation',
    });
  }

  if (hasRoleplay) {
    hooks.push({
      description: 'NPCs encountered may have their own agendas',
      connection: 'Social encounters revealed connections that could be explored further.',
      adventureType: 'Political intrigue or faction conflict',
    });
  }

  return hooks;
}

/**
 * T030: Format DM notes document as markdown
 */
export function formatDMNotesMarkdown(doc: DMNotesDocument): string {
  const lines: string[] = [];

  lines.push(`# DM Notes: ${doc.sessionTitle}`);
  lines.push('');
  lines.push('*For DM eyes only - contains spoilers and secrets*');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Setting Background
  lines.push('## Setting Background');
  lines.push('');
  lines.push(`**Location History**: ${doc.settingBackground.locationHistory}`);
  lines.push('');
  lines.push(`**Atmosphere**: ${doc.settingBackground.atmosphere}`);
  lines.push('');
  lines.push(`**World Context**: ${doc.settingBackground.worldContext}`);
  lines.push('');

  // Character Notes
  if (doc.characterNotes.length > 0) {
    lines.push('## Character Notes');
    lines.push('');
    for (const char of doc.characterNotes) {
      lines.push(`### ${char.name} (${char.role})`);
      lines.push('');
      lines.push(`**Appears in**: Encounter ${char.appearsIn}`);
      lines.push('');
      lines.push(`**Motivation**: ${char.motivation}`);
      if (char.hiddenAgenda) {
        lines.push('');
        lines.push(`**Hidden Agenda**: ${char.hiddenAgenda}`);
      }
      if (char.faction) {
        lines.push('');
        lines.push(`**Faction**: ${char.faction}`);
      }
      lines.push('');
    }
  }

  // Secrets & Discoveries
  if (doc.secrets.length > 0) {
    lines.push('## Secrets & Discoveries');
    lines.push('');
    for (const secret of doc.secrets) {
      lines.push(`### ${secret.location}`);
      lines.push('');
      lines.push(`**Secret**: ${secret.content}`);
      lines.push('');
      lines.push(`**Discovery**: ${secret.discoveryMethod}${secret.dc ? ` (DC ${secret.dc})` : ''}`);
      lines.push('');
    }
  }

  // Session Management
  lines.push('## Session Management');
  lines.push('');
  lines.push(`**Pacing**: ${doc.sessionManagement.pacingAdvice}`);
  lines.push('');
  lines.push(`**Timing**: ${doc.sessionManagement.timingNotes}`);
  lines.push('');

  // Contingencies
  lines.push('## Contingencies');
  lines.push('');
  lines.push(`**Alternative Paths**: ${doc.contingencies.alternativePaths}`);
  lines.push('');
  lines.push(`**Backup Encounters**: ${doc.contingencies.backupEncounters}`);
  lines.push('');
  lines.push(`**Failure Recovery**: ${doc.contingencies.failureRecovery}`);
  lines.push('');

  // Future Connections
  if (doc.futureConnections.length > 0) {
    lines.push('## Future Connections');
    lines.push('');
    for (const hook of doc.futureConnections) {
      lines.push(`### ${hook.description}`);
      lines.push('');
      lines.push(hook.connection);
      if (hook.adventureType) {
        lines.push('');
        lines.push(`*Suggested adventure type: ${hook.adventureType}*`);
      }
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('');
  lines.push(`*Generated: ${new Date().toISOString()}*`);

  return lines.join('\n');
}

/**
 * T032: Validate DM notes document has at least 3 populated sections
 */
export function validateDMNotesDocument(doc: DMNotesDocument): boolean {
  let populatedSections = 0;

  // Check each section
  if (doc.settingBackground.locationHistory || doc.settingBackground.atmosphere) {
    populatedSections++;
  }

  if (doc.characterNotes.length > 0) {
    populatedSections++;
  }

  if (doc.secrets.length > 0) {
    populatedSections++;
  }

  if (doc.sessionManagement.pacingAdvice || doc.sessionManagement.timingNotes) {
    populatedSections++;
  }

  if (doc.contingencies.alternativePaths || doc.contingencies.backupEncounters) {
    populatedSections++;
  }

  if (doc.futureConnections.length > 0) {
    populatedSections++;
  }

  return populatedSections >= 3;
}
