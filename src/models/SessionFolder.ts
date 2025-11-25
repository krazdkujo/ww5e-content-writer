/**
 * Session Folder Models
 * Data structures for session folder output and enemy stat block references
 */

/**
 * Reference to an enemy stat block file within the session folder
 */
export interface EnemyStatBlockRef {
  /** Enemy name as displayed in session */
  name: string;

  /** Filesystem-safe slug */
  slug: string;

  /** Relative path from session folder (e.g., "enemies/goblin.md") */
  relativePath: string;

  /** Absolute path to stat block file */
  absolutePath: string;

  /** Challenge rating */
  cr: number;

  /** Source of the stat block: 'cache' for existing data, 'generated' for new */
  source: 'cache' | 'generated';

  /** If generated, metadata about the generation process */
  generationMetadata?: {
    generatedAt: string;
    generationTimeMs: number;
  };
}

/**
 * Metadata for a generated session folder
 */
export interface SessionFolder {
  /** Filesystem-safe slug derived from session title */
  slug: string;

  /** Absolute path to the session folder */
  folderPath: string;

  /** Path to main session document (session.md) */
  sessionDocPath: string;

  /** Path to DM notes document (dm-notes.md) */
  dmNotesPath: string;

  /** Path to README index file */
  indexPath: string;

  /** Paths to enemy stat block files (empty if no combat encounters) */
  enemyStatBlockPaths: EnemyStatBlockRef[];

  /** Whether enemies folder was created */
  hasEnemiesFolder: boolean;

  /** Creation timestamp (ISO format) */
  createdAt: string;

  /** Original session outline title */
  outlineTitle: string;
}

/**
 * Configuration options for session output
 */
export interface SessionOutputConfig {
  /** Base directory for sessions (default: 'sessions') */
  baseDirectory: string;

  /** Maximum slug length (default: 50) */
  maxSlugLength: number;

  /** Whether to generate README index (default: true) */
  generateIndex: boolean;

  /** Whether to skip enemies folder if no combat (default: true) */
  skipEmptyEnemiesFolder: boolean;

  /** Custom output path override */
  customOutputPath?: string;
}

/** Default configuration for session output */
export const DEFAULT_SESSION_OUTPUT_CONFIG: SessionOutputConfig = {
  baseDirectory: 'sessions',
  maxSlugLength: 50,
  generateIndex: true,
  skipEmptyEnemiesFolder: true,
};
