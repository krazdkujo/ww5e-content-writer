/**
 * Session Output Writer Service
 * Orchestrates folder creation and file output for session generation
 */

import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import type { SessionOutline } from '../models/SessionOutline.js';
import type { SessionFolder, EnemyStatBlockRef } from '../models/SessionFolder.js';
import { findUniqueSlug } from '../utils/slugGenerator.js';
import { formatSessionOutput } from './sessionGenerator.js';
import { resolveStatBlocks, generateStatBlock, formatCachedStatBlock } from './statBlockResolver.js';
import { generateDMNotesDocument, formatDMNotesMarkdown } from './dmNotesGenerator.js';

/** Base directory for session output */
const SESSIONS_DIR = 'sessions';

/** Directory containing cached 5e.tools monster data */
const CACHE_DIR = 'sources/5etools/monsters';

/**
 * Write a complete session folder with all components
 * @param outline - The generated session outline
 * @param customPath - Optional custom folder name override
 * @returns Metadata about the created session folder
 */
export async function writeSessionFolder(
  outline: SessionOutline,
  customPath?: string
): Promise<SessionFolder> {
  // T005: Resolve folder path with slug generation and conflict handling
  const slug = customPath
    ? findUniqueSlug(customPath, SESSIONS_DIR)
    : findUniqueSlug(outline.title, SESSIONS_DIR);

  // T006: Create base directory structure
  const folderPath = resolve(join(SESSIONS_DIR, slug));

  // Ensure sessions directory exists
  if (!existsSync(SESSIONS_DIR)) {
    mkdirSync(SESSIONS_DIR, { recursive: true });
  }

  // Create session folder
  mkdirSync(folderPath, { recursive: true });

  // Define file paths
  const sessionDocPath = join(folderPath, 'session.md');
  const dmNotesPath = join(folderPath, 'dm-notes.md');
  const indexPath = join(folderPath, 'README.md');

  // T019: Extract combat entities from encounters
  const combatEntities = outline.encounters
    .filter(e => e.type === 'combat' && e.namedEntities)
    .flatMap(e => e.namedEntities || []);

  // T020/T023: Create enemies directory only if combat encounters exist
  const hasCombat = combatEntities.length > 0;
  let enemyRefs: EnemyStatBlockRef[] = [];

  if (hasCombat) {
    const enemiesDir = join(folderPath, 'enemies');
    mkdirSync(enemiesDir, { recursive: true });

    // T021: Resolve and write stat blocks with deduplication
    const statBlockMap = await resolveStatBlocks(combatEntities, outline.parameters.partyLevel);

    for (const [name, ref] of statBlockMap) {
      const filePath = join(enemiesDir, `${ref.slug}.md`);
      ref.absolutePath = filePath;

      // Generate or format stat block content
      let content: string;
      if (ref.source === 'generated') {
        try {
          content = await generateStatBlock(name, ref.cr);
          ref.generationMetadata = {
            generatedAt: new Date().toISOString(),
            generationTimeMs: 0, // Already captured in generateStatBlock
          };
        } catch (error) {
          // Fallback to placeholder if generation fails
          content = formatCachedStatBlock(name, ref.cr);
        }
      } else {
        // Format cached stat block
        const cachePath = join(CACHE_DIR, `${ref.slug}.json`);
        let cachedData;
        try {
          cachedData = JSON.parse(readFileSync(cachePath, 'utf-8'));
        } catch {
          // Ignore read errors, will use fallback
        }
        content = formatCachedStatBlock(name, ref.cr, cachedData);
      }

      writeFileSync(filePath, content, 'utf-8');
      enemyRefs.push(ref);
    }
  }

  // T008: Write session.md (main document)
  const sessionContent = formatSessionOutput(outline);
  writeFileSync(sessionDocPath, sessionContent, 'utf-8');

  // T031: Write dm-notes.md
  const dmNotesDoc = generateDMNotesDocument(outline);
  const dmNotesContent = formatDMNotesMarkdown(dmNotesDoc);
  writeFileSync(dmNotesPath, dmNotesContent, 'utf-8');

  // T036: Write README.md (index document)
  const indexContent = generateIndexMarkdown(outline.title, hasCombat, enemyRefs);
  writeFileSync(indexPath, indexContent, 'utf-8');

  // T007: Build and return SessionFolder metadata
  const sessionFolder: SessionFolder = {
    slug,
    folderPath,
    sessionDocPath,
    dmNotesPath,
    indexPath,
    enemyStatBlockPaths: enemyRefs,
    hasEnemiesFolder: hasCombat,
    createdAt: new Date().toISOString(),
    outlineTitle: outline.title,
  };

  return sessionFolder;
}

/**
 * T033: Generate README.md index content with session title and timestamp
 * T034: Add Contents section with links to session.md and dm-notes.md
 * T035: Add Enemies section listing all stat blocks with CR and relative links
 * T037: Ensure index omits Enemies section when no combat encounters
 * @param title - Session title
 * @param hasCombat - Whether the session has combat encounters
 * @param enemyRefs - Array of enemy stat block references
 * @returns Markdown-formatted index content
 */
function generateIndexMarkdown(
  title: string,
  hasCombat: boolean,
  enemyRefs: EnemyStatBlockRef[]
): string {
  const lines: string[] = [];

  // T033: Title and timestamp
  lines.push(`# ${title}`);
  lines.push('');
  lines.push(`*Generated: ${new Date().toISOString()}*`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // T034: Contents section with links to session.md and dm-notes.md
  lines.push('## Contents');
  lines.push('');
  lines.push('- [Session Outline](./session.md) - Main session document with encounters and timing');
  lines.push('- [DM Notes](./dm-notes.md) - DM-only setting information, secrets, and contingencies');
  lines.push('');

  // T035/T037: Enemies section (only when combat encounters exist)
  if (hasCombat && enemyRefs.length > 0) {
    lines.push('## Enemies');
    lines.push('');
    lines.push('Stat blocks for creatures encountered in this session:');
    lines.push('');

    // Sort enemies by CR (descending) for better organization
    const sortedEnemies = [...enemyRefs].sort((a, b) => b.cr - a.cr);

    for (const enemy of sortedEnemies) {
      const sourceLabel = enemy.source === 'cache' ? 'cached' : 'generated';
      lines.push(`- [${enemy.name}](./enemies/${enemy.slug}.md) - CR ${enemy.cr} (${sourceLabel})`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('*This folder was generated by the `/dnd-session` command.*');

  return lines.join('\n');
}
