// T025: Version history service for enemy storage and tracking

import type { EnemyStatBlock } from '../models/EnemyStatBlock.js';
import type { EnemyMetadata, VersionEntry } from '../models/EnemyMetadata.js';
import type { EncounterDifficulty } from '../models/PartyProfile.js';
import { atomicWriteJSON, createSymlinkOrCopy } from '../utils/fileStorage.js';
import { formatStatBlock } from '../utils/markdownFormatter.js';
import * as path from 'path';
import * as fs from 'fs';

const ENEMIES_BASE_DIR = path.join(process.cwd(), 'sources', 'enemies');
const MAX_VERSIONS = 50;

function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  // Truncate to 200 characters max to ensure full file path stays under filesystem limits
  // This leaves room for "-v999-cr.md" suffix (13 chars) + directory structure
  const MAX_SLUG_LENGTH = 200;
  if (slug.length > MAX_SLUG_LENGTH) {
    console.warn(`[Version History] Slug truncated from ${slug.length} to ${MAX_SLUG_LENGTH} characters`);
    return slug.substring(0, MAX_SLUG_LENGTH);
  }

  return slug;
}

function getEnemyDir(slug: string): string {
  return path.join(ENEMIES_BASE_DIR, slug);
}

function getMetadataPath(slug: string): string {
  return path.join(getEnemyDir(slug), 'metadata.json');
}

function getVersionPath(slug: string, version: number): string {
  return path.join(getEnemyDir(slug), `${slug}-v${version}.md`);
}

function getLatestPath(slug: string): string {
  return path.join(getEnemyDir(slug), `${slug}-latest.md`);
}

function getCRDocumentationPath(slug: string, version: number): string {
  return path.join(getEnemyDir(slug), `${slug}-v${version}-cr.md`);
}

export { getCRDocumentationPath };

async function loadMetadata(slug: string): Promise<EnemyMetadata | null> {
  const metadataPath = getMetadataPath(slug);

  if (!fs.existsSync(metadataPath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(metadataPath, 'utf-8');
    return JSON.parse(content) as EnemyMetadata;
  } catch (error) {
    console.error(`Failed to load metadata for ${slug}:`, error);
    return null;
  }
}

async function saveMetadata(slug: string, metadata: EnemyMetadata): Promise<void> {
  const metadataPath = getMetadataPath(slug);
  await atomicWriteJSON(metadataPath, metadata);
}

async function cleanupOldVersions(slug: string, metadata: EnemyMetadata): Promise<void> {
  if (metadata.totalVersions <= MAX_VERSIONS) {
    return;
  }

  // Sort versions by version number ascending
  const sortedVersions = [...metadata.versions].sort((a, b) => a.version - b.version);

  // Calculate how many to delete
  const versionsToDelete = metadata.totalVersions - MAX_VERSIONS;
  const versionsToRemove = sortedVersions.slice(0, versionsToDelete);

  for (const versionEntry of versionsToRemove) {
    const versionPath = getVersionPath(slug, versionEntry.version);

    if (fs.existsSync(versionPath)) {
      fs.unlinkSync(versionPath);
    }
  }

  // Update metadata to remove deleted versions
  metadata.versions = metadata.versions.filter(
    v => !versionsToRemove.find(r => r.version === v.version)
  );
  metadata.totalVersions = metadata.versions.length;
}

async function handleLegacyLatestFile(slug: string): Promise<void> {
  const oldLatestPath = path.join(getEnemyDir(slug), 'latest.md');
  const newLatestPath = getLatestPath(slug);

  // Only handle migration if old file exists and new doesn't
  if (fs.existsSync(oldLatestPath) && !fs.existsSync(newLatestPath)) {
    console.log(`[Migration] Detected legacy latest.md for ${slug}`);
    console.log(`[Migration] Transitioning from 'legacy' to 'slug-prefixed' naming...`);

    // Load metadata to update migration status
    const metadata = await loadMetadata(slug);
    if (metadata) {
      const previousStatus = metadata.migrationStatus || 'not-started';
      metadata.migrationStatus = 'in-progress';
      metadata.deprecatedFiles = metadata.deprecatedFiles || [];
      if (!metadata.deprecatedFiles.includes('latest.md')) {
        metadata.deprecatedFiles.push('latest.md');
      }
      await saveMetadata(slug, metadata);

      console.log(`[Migration] Status: ${previousStatus} → in-progress`);
      console.log(`[Migration] Marked latest.md as deprecated (will coexist with ${slug}-latest.md)`);
    }
  }
}

export interface SaveEnemyOptions {
  enemy: EnemyStatBlock;
  input: {
    partySize: number;
    partyLevel: number;
    difficulty: EncounterDifficulty;
    templateUsed?: string;
    // T023: Track flavor parameters for regeneration
    customAbilities?: string;
    customAppearance?: string;
    customBehavior?: string;
    customPersonality?: string;
    settingPath?: string;
  };
  output: {
    targetCR: number;
    actualCR: number;
    crVariance: number;
    warningCount: number;
    generationTimeMs: number;
    // T023: Track flavor generation metrics
    flavorGenerationTimeMs?: number;
    flavorValidationWarnings?: number;
  };
  changeDescription?: string;
  changedBy?: string;
}

export async function saveEnemy(options: SaveEnemyOptions): Promise<{
  slug: string;
  version: number;
  filePath: string;
}> {
  const slug = slugify(options.enemy.name);
  const enemyDir = getEnemyDir(slug);

  // Create directory if it doesn't exist
  if (!fs.existsSync(enemyDir)) {
    fs.mkdirSync(enemyDir, { recursive: true });
  }

  // Load existing metadata or create new
  let metadata = await loadMetadata(slug);
  const now = new Date().toISOString();

  if (!metadata) {
    // New enemy
    metadata = {
      name: options.enemy.name,
      slug,
      latestVersion: 1,
      totalVersions: 1,
      createdAt: now,
      updatedAt: now,
      versions: [],
      fileNamingVersion: 'slug-prefixed',
    };
  } else {
    // Existing enemy - increment version
    metadata.latestVersion += 1;
    metadata.totalVersions += 1;
    metadata.updatedAt = now;

    // Ensure fileNamingVersion is set for existing NPCs
    if (!metadata.fileNamingVersion) {
      metadata.fileNamingVersion = 'slug-prefixed';
    }

    // Handle legacy latest.md migration
    await handleLegacyLatestFile(slug);
  }

  const version = metadata.latestVersion;
  const versionPath = getVersionPath(slug, version);

  // Create version entry
  const versionEntry: VersionEntry = {
    version,
    createdAt: now,
    filePath: versionPath,
    input: options.input,
    output: options.output,
    changeDescription: options.changeDescription,
    changedBy: options.changedBy,
  };

  metadata.versions.push(versionEntry);

  // Save markdown stat block
  const markdown = formatStatBlock(options.enemy);
  fs.writeFileSync(versionPath, markdown, 'utf-8');

  // Save metadata
  await saveMetadata(slug, metadata);

  // Create/update latest.md link
  await createSymlinkOrCopy(versionPath, getLatestPath(slug));

  // Cleanup old versions if needed
  await cleanupOldVersions(slug, metadata);

  // Save updated metadata after cleanup
  if (metadata.totalVersions > MAX_VERSIONS) {
    await saveMetadata(slug, metadata);
  }

  return {
    slug,
    version,
    filePath: versionPath,
  };
}

export async function getEnemyVersion(slug: string, version: number): Promise<string | null> {
  const versionPath = getVersionPath(slug, version);

  if (!fs.existsSync(versionPath)) {
    return null;
  }

  return fs.readFileSync(versionPath, 'utf-8');
}

export async function getLatestEnemy(slug: string): Promise<string | null> {
  const latestPath = getLatestPath(slug);

  if (!fs.existsSync(latestPath)) {
    return null;
  }

  return fs.readFileSync(latestPath, 'utf-8');
}

export async function getEnemyMetadata(slug: string): Promise<EnemyMetadata | null> {
  return loadMetadata(slug);
}

export async function listEnemies(): Promise<EnemyMetadata[]> {
  if (!fs.existsSync(ENEMIES_BASE_DIR)) {
    return [];
  }

  const enemies: EnemyMetadata[] = [];
  const slugs = fs.readdirSync(ENEMIES_BASE_DIR);

  for (const slug of slugs) {
    const metadata = await loadMetadata(slug);
    if (metadata) {
      enemies.push(metadata);
    }
  }

  return enemies;
}

export async function rollbackEnemy(slug: string, targetVersion: number): Promise<{
  success: boolean;
  message: string;
}> {
  const metadata = await loadMetadata(slug);

  if (!metadata) {
    return {
      success: false,
      message: `Enemy '${slug}' not found`,
    };
  }

  const versionEntry = metadata.versions.find(v => v.version === targetVersion);

  if (!versionEntry) {
    return {
      success: false,
      message: `Version ${targetVersion} not found for enemy '${slug}'`,
    };
  }

  const versionPath = getVersionPath(slug, targetVersion);

  if (!fs.existsSync(versionPath)) {
    return {
      success: false,
      message: `Version file ${versionPath} not found`,
    };
  }

  // Update latest.md to point to target version
  await createSymlinkOrCopy(versionPath, getLatestPath(slug));

  return {
    success: true,
    message: `Rolled back '${slug}' to version ${targetVersion}`,
  };
}
