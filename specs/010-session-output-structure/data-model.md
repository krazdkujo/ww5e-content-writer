# Data Model: Session Output Structure

**Feature**: 010-session-output-structure
**Date**: 2025-11-25

## Overview

This document defines the data structures for the session folder output feature. These models extend the existing session generation system to support organized file output.

## New Entities

### SessionFolder

Represents the complete output structure for a generated session.

```typescript
/**
 * Metadata for a generated session folder
 */
interface SessionFolder {
  /** Filesystem-safe slug derived from session title */
  slug: string;

  /** Absolute path to the session folder */
  folderPath: string;

  /** Path to main session document */
  sessionDocPath: string;

  /** Path to DM notes document */
  dmNotesPath: string;

  /** Path to README index file */
  indexPath: string;

  /** Paths to enemy stat block files (empty if no combat encounters) */
  enemyStatBlockPaths: EnemyStatBlockRef[];

  /** Whether enemies folder was created */
  hasEnemiesFolder: boolean;

  /** Creation timestamp */
  createdAt: string;

  /** Original session outline reference */
  outlineTitle: string;
}
```

### EnemyStatBlockRef

Reference to an enemy stat block file within the session folder.

```typescript
/**
 * Reference to an enemy stat block file
 */
interface EnemyStatBlockRef {
  /** Enemy name as displayed in session */
  name: string;

  /** Filesystem-safe slug */
  slug: string;

  /** Relative path from session folder */
  relativePath: string;

  /** Absolute path to stat block file */
  absolutePath: string;

  /** Challenge rating */
  cr: number;

  /** Source: 'cache' | 'generated' */
  source: 'cache' | 'generated';

  /** If generated, reference to generation metadata */
  generationMetadata?: {
    generatedAt: string;
    generationTimeMs: number;
  };
}
```

### DMNotesDocument

Structure for the DM-only notes document.

```typescript
/**
 * Content structure for dm-notes.md
 */
interface DMNotesDocument {
  /** Session title for header */
  sessionTitle: string;

  /** Setting background section */
  settingBackground: {
    /** Location history and context */
    locationHistory: string;
    /** Atmospheric description */
    atmosphere: string;
    /** World context relevant to session */
    worldContext: string;
  };

  /** Character notes section */
  characterNotes: CharacterNote[];

  /** Secrets and discoveries section */
  secrets: Secret[];

  /** Session management section */
  sessionManagement: {
    /** Pacing adjustments advice */
    pacingAdvice: string;
    /** Timing considerations */
    timingNotes: string;
  };

  /** Contingencies section */
  contingencies: {
    /** Alternative paths players might take */
    alternativePaths: string;
    /** Backup encounters if session runs short */
    backupEncounters: string;
    /** Failure states and recovery */
    failureRecovery: string;
  };

  /** Future connections section */
  futureConnections: PlotHook[];
}
```

### CharacterNote

NPC or enemy character details for DM reference.

```typescript
/**
 * Character information for DM reference
 */
interface CharacterNote {
  /** Character name */
  name: string;

  /** Role in session (boss, elite, standard, minion, leader) */
  role: string;

  /** Character motivation */
  motivation: string;

  /** Hidden agenda or secret */
  hiddenAgenda?: string;

  /** Faction affiliation */
  faction?: string;

  /** Encounter where character appears */
  appearsIn: number;
}
```

### Secret

Hidden information players may discover.

```typescript
/**
 * Secret or discoverable information
 */
interface Secret {
  /** What the secret is */
  content: string;

  /** How players might discover it */
  discoveryMethod: string;

  /** DC for investigation/perception if applicable */
  dc?: number;

  /** Location where secret can be found */
  location: string;
}
```

### PlotHook

Future adventure connection.

```typescript
/**
 * Hook for future adventures
 */
interface PlotHook {
  /** Brief description of the hook */
  description: string;

  /** How it connects to current session */
  connection: string;

  /** Suggested follow-up adventure type */
  adventureType?: string;
}
```

### SessionOutputConfig

Configuration for session output behavior.

```typescript
/**
 * Configuration options for session output
 */
interface SessionOutputConfig {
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
```

## Extended Entities

### SessionParameters (Extended)

Add output configuration to existing session parameters.

```typescript
// Extension to existing SessionParameters
interface SessionParameters {
  // ... existing fields ...

  /** Output path override (replaces auto-generated slug) */
  outputPath: string | null;

  /** Output mode: 'terminal' for quick output, 'folder' for organized output */
  outputMode?: 'terminal' | 'folder';
}
```

### Encounter (Extended)

Add enemy references to existing encounter model.

```typescript
// Extension to existing Encounter
interface Encounter {
  // ... existing fields ...

  /** References to enemy stat blocks used in this encounter */
  enemyRefs?: EnemyStatBlockRef[];
}
```

## Entity Relationships

```
SessionOutline
    │
    ├── parameters: SessionParameters
    │       └── outputPath, outputMode
    │
    ├── encounters: Encounter[]
    │       ├── namedEntities: NamedEntity[]
    │       └── enemyRefs: EnemyStatBlockRef[] (NEW)
    │
    ├── locationOverview: LocationOverview
    │
    └── dmNotes: DMNotes
            │
            └─────────────────┐
                              ▼
                    DMNotesDocument (NEW)
                        ├── settingBackground (from LocationOverview)
                        ├── characterNotes (from NamedEntity[])
                        ├── secrets (from environmental features)
                        ├── sessionManagement (from DMNotes)
                        ├── contingencies (from DMNotes)
                        └── futureConnections (generated)

SessionFolder (NEW)
    ├── slug: string
    ├── sessionDocPath → session.md
    ├── dmNotesPath → dm-notes.md
    ├── indexPath → README.md
    └── enemyStatBlockPaths: EnemyStatBlockRef[]
            └── Each → enemies/{slug}.md
```

## State Transitions

### Session Generation Flow

```
1. GENERATING
   └── SessionOutline created with encounters and entities

2. RESOLVING_ENEMIES
   └── For each combat encounter:
       ├── Check cache for enemy stat blocks
       └── Generate missing via EnemyGeneratorAgent

3. WRITING_OUTPUT
   ├── Create session folder
   ├── Write session.md
   ├── Write dm-notes.md
   ├── Write enemies/*.md (if combat encounters exist)
   └── Write README.md

4. COMPLETE
   └── SessionFolder metadata returned
```

### Output Path Resolution

```
Input: outputPath parameter
    │
    ├── null + quick mode → Terminal output (no folder)
    │
    ├── null + normal mode → Auto-generate slug from title
    │       └── Check for conflicts, append -2, -3, etc.
    │
    └── provided path → Use as folder name
            └── Sanitize for filesystem safety
```

## Validation Rules

### Slug Validation
- Lowercase alphanumeric and hyphens only
- Maximum 50 characters
- No leading/trailing hyphens
- No consecutive hyphens

### Folder Structure Validation
- Session folder must be unique (or versioned)
- All files must be written successfully
- enemies/ folder only created if combat encounters exist
- README.md must link to all existing files

### DMNotesDocument Validation
- Must have at least 3 populated sections (SC-003)
- All character names must match session entities
- All secrets must reference valid locations
