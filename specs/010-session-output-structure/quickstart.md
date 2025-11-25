# Quickstart: Session Output Structure

**Feature**: 010-session-output-structure
**Date**: 2025-11-25

## Overview

This guide provides implementation steps for adding organized folder output to the `/dnd-session` command.

## Prerequisites

- Existing `/dnd-session` command working (spec 008)
- Session location flavor implemented (spec 009)
- `/dnd-npc` command and `EnemyGeneratorAgent` available (spec 003)

## Implementation Order

### Step 1: Create Utility Module

**File**: `src/utils/slugGenerator.ts`

Extract and enhance slug generation from `npc.ts`:

```typescript
import { existsSync } from 'fs';
import { join } from 'path';
import { createHash } from 'crypto';

const MAX_SLUG_LENGTH = 50;

export function generateSlug(input: string): string {
  let slug = input
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (slug.length > MAX_SLUG_LENGTH) {
    const hash = createHash('md5').update(input).digest('hex').slice(0, 4);
    slug = slug.slice(0, MAX_SLUG_LENGTH - 5) + '-' + hash;
  }

  return slug;
}

export function findUniqueSlug(baseName: string, baseDir: string): string {
  const baseSlug = generateSlug(baseName);
  let slug = baseSlug;
  let suffix = 2;

  while (existsSync(join(baseDir, slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}
```

### Step 2: Create Data Models

**File**: `src/models/SessionFolder.ts`

```typescript
export interface EnemyStatBlockRef {
  name: string;
  slug: string;
  relativePath: string;
  absolutePath: string;
  cr: number;
  source: 'cache' | 'generated';
}

export interface SessionFolder {
  slug: string;
  folderPath: string;
  sessionDocPath: string;
  dmNotesPath: string;
  indexPath: string;
  enemyStatBlockPaths: EnemyStatBlockRef[];
  hasEnemiesFolder: boolean;
  createdAt: string;
  outlineTitle: string;
}
```

**File**: `src/models/DMNotesDocument.ts`

```typescript
export interface CharacterNote {
  name: string;
  role: string;
  motivation: string;
  hiddenAgenda?: string;
  faction?: string;
  appearsIn: number;
}

export interface Secret {
  content: string;
  discoveryMethod: string;
  dc?: number;
  location: string;
}

export interface PlotHook {
  description: string;
  connection: string;
  adventureType?: string;
}

export interface DMNotesDocument {
  sessionTitle: string;
  settingBackground: {
    locationHistory: string;
    atmosphere: string;
    worldContext: string;
  };
  characterNotes: CharacterNote[];
  secrets: Secret[];
  sessionManagement: {
    pacingAdvice: string;
    timingNotes: string;
  };
  contingencies: {
    alternativePaths: string;
    backupEncounters: string;
    failureRecovery: string;
  };
  futureConnections: PlotHook[];
}
```

### Step 3: Create Stat Block Resolver

**File**: `src/services/statBlockResolver.ts`

```typescript
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { EnemyGeneratorAgent } from '../agents/enemyGenerator.js';
import { generateSlug } from '../utils/slugGenerator.js';
import type { EnemyStatBlockRef } from '../models/SessionFolder.js';
import type { NamedEntity } from '../models/NamedEntity.js';

const CACHE_DIR = 'sources/5etools/monsters';

export async function resolveStatBlocks(
  entities: NamedEntity[],
  partyLevel: number
): Promise<Map<string, EnemyStatBlockRef>> {
  const results = new Map<string, EnemyStatBlockRef>();
  const seenNames = new Set<string>();

  for (const entity of entities) {
    if (seenNames.has(entity.name)) continue;
    seenNames.add(entity.name);

    const slug = generateSlug(entity.name);
    const cachePath = join(CACHE_DIR, `${slug}.json`);

    if (existsSync(cachePath)) {
      // Use cached stat block
      const cached = JSON.parse(readFileSync(cachePath, 'utf-8'));
      results.set(entity.name, {
        name: entity.name,
        slug,
        relativePath: `enemies/${slug}.md`,
        absolutePath: '', // Set during write
        cr: cached.cr || estimateCR(entity.role, partyLevel),
        source: 'cache',
      });
    } else {
      // Generate via EnemyGeneratorAgent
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

function estimateCR(role: string, partyLevel: number): number {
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

export async function generateStatBlock(
  name: string,
  cr: number
): Promise<string> {
  const agent = new EnemyGeneratorAgent();
  const result = await agent.generate({
    targetCR: cr,
    template: { name },
  });

  // Return the markdown content from the stat block
  return formatStatBlockMarkdown(result.statBlock);
}

function formatStatBlockMarkdown(statBlock: any): string {
  // Use existing markdown formatter or inline format
  // This would mirror the format from statBlockGenerator.ts
  return `# ${statBlock.name}\n\n*${statBlock.size} ${statBlock.type}*\n\n...`;
}
```

### Step 4: Create DM Notes Generator

**File**: `src/services/dmNotesGenerator.ts`

```typescript
import type { SessionOutline } from '../models/SessionOutline.js';
import type { DMNotesDocument, CharacterNote, Secret, PlotHook } from '../models/DMNotesDocument.js';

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
      failureRecovery: 'If players fail key objectives, consider partial success outcomes.',
    },
    futureConnections: generatePlotHooks(outline),
  };
}

function extractSettingBackground(outline: SessionOutline) {
  const loc = outline.locationOverview;
  return {
    locationHistory: loc?.historyHint || 'No specific history established.',
    atmosphere: loc?.atmosphere || 'Standard adventuring environment.',
    worldContext: `Session theme: ${outline.prompt}`,
  };
}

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

function generateMotivation(role: string, category: string): string {
  // Generate appropriate motivation based on role
  const motivations: Record<string, string> = {
    'boss': 'Seeks to complete their grand plan and eliminate interference.',
    'elite': 'Loyal to their leader, fights to protect their position.',
    'standard': 'Following orders, survival is primary concern.',
    'minion': 'Fearful of superiors, will flee if outmatched.',
    'leader': 'Ambitious and calculating, always looking for advantage.',
  };
  return motivations[role] || 'Unknown motivations.';
}

function extractSecrets(outline: SessionOutline): Secret[] {
  const secrets: Secret[] = [];

  if (outline.locationOverview) {
    for (const feature of outline.locationOverview.environmentalFeatures) {
      if (feature.hasMechanicalEffect && feature.mechanicalNote) {
        secrets.push({
          content: feature.mechanicalNote,
          discoveryMethod: 'Investigation or Perception check',
          dc: 15,
          location: feature.name,
        });
      }
    }
  }

  return secrets;
}

function generatePlotHooks(outline: SessionOutline): PlotHook[] {
  return [{
    description: `Unresolved threads from: ${outline.title}`,
    connection: 'Events from this session may have consequences.',
    adventureType: 'Sequel or continuation',
  }];
}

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
      lines.push(`**Motivation**: ${char.motivation}`);
      if (char.hiddenAgenda) {
        lines.push(`**Hidden Agenda**: ${char.hiddenAgenda}`);
      }
      lines.push('');
    }
  }

  // Secrets
  if (doc.secrets.length > 0) {
    lines.push('## Secrets & Discoveries');
    lines.push('');
    for (const secret of doc.secrets) {
      lines.push(`- **${secret.location}**: ${secret.content}`);
      lines.push(`  - *Discovery*: ${secret.discoveryMethod}${secret.dc ? ` (DC ${secret.dc})` : ''}`);
    }
    lines.push('');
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
      lines.push(`- **${hook.description}**`);
      lines.push(`  - ${hook.connection}`);
      if (hook.adventureType) {
        lines.push(`  - *Suggested*: ${hook.adventureType}`);
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}
```

### Step 5: Create Session Output Writer

**File**: `src/services/sessionOutputWriter.ts`

```typescript
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import type { SessionOutline } from '../models/SessionOutline.js';
import type { SessionFolder, EnemyStatBlockRef } from '../models/SessionFolder.js';
import { findUniqueSlug } from '../utils/slugGenerator.js';
import { formatSessionOutput } from './sessionGenerator.js';
import { generateDMNotesDocument, formatDMNotesMarkdown } from './dmNotesGenerator.js';
import { resolveStatBlocks, generateStatBlock } from './statBlockResolver.js';

const SESSIONS_DIR = 'sessions';

export async function writeSessionFolder(
  outline: SessionOutline,
  customPath?: string
): Promise<SessionFolder> {
  // 1. Determine folder path
  const slug = customPath
    ? findUniqueSlug(customPath, SESSIONS_DIR)
    : findUniqueSlug(outline.title, SESSIONS_DIR);

  const folderPath = resolve(join(SESSIONS_DIR, slug));

  // 2. Create directories
  mkdirSync(folderPath, { recursive: true });

  // 3. Collect combat enemies
  const combatEntities = outline.encounters
    .filter(e => e.type === 'combat' && e.namedEntities)
    .flatMap(e => e.namedEntities || []);

  const hasCombat = combatEntities.length > 0;
  let enemyRefs: EnemyStatBlockRef[] = [];

  if (hasCombat) {
    // 4. Create enemies directory and resolve stat blocks
    const enemiesDir = join(folderPath, 'enemies');
    mkdirSync(enemiesDir, { recursive: true });

    const statBlockMap = await resolveStatBlocks(combatEntities, outline.parameters.partyLevel);

    for (const [name, ref] of statBlockMap) {
      const filePath = join(enemiesDir, `${ref.slug}.md`);
      ref.absolutePath = filePath;

      // Generate or format stat block content
      let content: string;
      if (ref.source === 'generated') {
        content = await generateStatBlock(name, ref.cr);
      } else {
        // Format cached stat block
        content = formatCachedStatBlock(name, ref.cr);
      }

      writeFileSync(filePath, content, 'utf-8');
      enemyRefs.push(ref);
    }
  }

  // 5. Write session.md (main document without DM secrets)
  const sessionPath = join(folderPath, 'session.md');
  const sessionContent = formatSessionOutput(outline);
  writeFileSync(sessionPath, sessionContent, 'utf-8');

  // 6. Write dm-notes.md
  const dmNotesPath = join(folderPath, 'dm-notes.md');
  const dmNotesDoc = generateDMNotesDocument(outline);
  const dmNotesContent = formatDMNotesMarkdown(dmNotesDoc);
  writeFileSync(dmNotesPath, dmNotesContent, 'utf-8');

  // 7. Write README.md (index)
  const indexPath = join(folderPath, 'README.md');
  const indexContent = generateIndexMarkdown(outline.title, enemyRefs);
  writeFileSync(indexPath, indexContent, 'utf-8');

  // 8. Return metadata
  return {
    slug,
    folderPath,
    sessionDocPath: sessionPath,
    dmNotesPath,
    indexPath,
    enemyStatBlockPaths: enemyRefs,
    hasEnemiesFolder: hasCombat,
    createdAt: new Date().toISOString(),
    outlineTitle: outline.title,
  };
}

function formatCachedStatBlock(name: string, cr: number): string {
  // Placeholder - would format from cached JSON
  return `# ${name}\n\n*Challenge ${cr}*\n\n[Stat block from cache]`;
}

function generateIndexMarkdown(title: string, enemies: EnemyStatBlockRef[]): string {
  const lines: string[] = [];

  lines.push(`# ${title}`);
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  lines.push('## Contents');
  lines.push('');
  lines.push('- [Session Document](./session.md) - Main session outline');
  lines.push('- [DM Notes](./dm-notes.md) - Setting details and secrets');
  lines.push('');

  if (enemies.length > 0) {
    lines.push('## Enemies');
    lines.push('');
    for (const enemy of enemies) {
      lines.push(`- [${enemy.name}](${enemy.relativePath}) (CR ${enemy.cr})`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('*Generated by /dnd-session*');

  return lines.join('\n');
}
```

### Step 6: Update Session Command

**File**: `src/commands/session.ts` (MODIFY)

Key changes:
1. Import `writeSessionFolder`
2. Add output mode logic based on `--quick` and `--output`
3. Call `writeSessionFolder` for folder output
4. Update success output to show folder structure

```typescript
// Add import
import { writeSessionFolder } from '../services/sessionOutputWriter.js';

// In main():
// After generating outline...

if (params.outputPath || !isQuick) {
  // Folder output mode
  console.log(`${COMMAND_PREFIX} Writing session folder...`);

  try {
    const folder = await writeSessionFolder(outline, params.outputPath);

    console.log(`${COMMAND_PREFIX} Created: ${folder.folderPath}/`);
    console.log(`  - session.md`);
    console.log(`  - dm-notes.md`);
    if (folder.hasEnemiesFolder) {
      console.log(`  - enemies/ (${folder.enemyStatBlockPaths.length} stat blocks)`);
    }
    console.log(`  - README.md`);

  } catch (error: any) {
    console.error(`${COMMAND_PREFIX} ERROR: Cannot write session folder: ${error.message}`);
    process.exit(EXIT_FILESYSTEM_ERROR);
  }
} else {
  // Terminal output mode (existing behavior)
  console.log(formatSessionOutput(outline));
}
```

## Testing Checklist

- [ ] Run `/dnd-session` in interactive mode - should create folder
- [ ] Run `/dnd-session --quick "test"` - should output to terminal only
- [ ] Run `/dnd-session --quick --output test "test"` - should create folder
- [ ] Verify `session.md` has no DM secrets
- [ ] Verify `dm-notes.md` has at least 3 sections populated
- [ ] Verify `enemies/` folder only created when combat encounters exist
- [ ] Verify slug generation handles special characters
- [ ] Verify duplicate folder names get versioned (-2, -3)
- [ ] Verify README.md links are correct

## Common Issues

### Issue: Import errors for new modules

Ensure all new `.ts` files have `.js` extension in imports (ES modules).

### Issue: EnemyGeneratorAgent not found

Import from correct path: `../agents/enemyGenerator.js`

### Issue: Stat blocks not formatting correctly

Reuse existing `formatStatBlockMarkdown` from `statBlockGenerator.ts` or extract shared utility.
