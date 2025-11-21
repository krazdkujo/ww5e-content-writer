# Data Model: Interactive NPC Creation Command

**Date**: 2025-11-20
**Feature**: 003-npc-slash-command

## Overview

This feature primarily orchestrates existing data models from the `EnemyGeneratorAgent` system. No new persistent data models are introduced—the command transforms user input into existing agent input interfaces and processes existing agent output interfaces.

## Input Data Model

### CommandArguments
**Source**: Parsed from `process.argv`
**Lifecycle**: Ephemeral (exists only during command execution)
**Purpose**: Raw command-line arguments before validation

```typescript
interface CommandArguments {
  isQuick: boolean;              // --quick flag present
  partySize?: string;            // --party-size <n>
  partyLevel?: string;           // --party-level <n>
  difficulty?: string;           // --difficulty <easy|medium|hard|deadly>
  targetCR?: string;             // --cr <n>
  npcName?: string;              // --name <name>
  creatureType?: string;         // --type <type>
  size?: string;                 // --size <size>
  alignment?: string;            // --alignment <alignment>
  campaignSetting?: string;      // --setting <setting>
}
```

**Validation Rules**:
- `partyLevel`: Must parse to integer 1-20 (FR-015)
- `partySize`: Must parse to integer 1-8 (FR-015)
- `targetCR`: Must parse to number 0-30 (FR-015)
- Cannot provide both `(partySize OR partyLevel)` AND `targetCR` (FR-016)
- `difficulty`: Must be one of `["easy", "medium", "hard", "deadly"]`

### ValidatedInput
**Source**: Transformed from CommandArguments after validation
**Lifecycle**: Ephemeral
**Purpose**: Validated and typed data ready for agent invocation

```typescript
interface ValidatedInput {
  generationMode: 'party' | 'direct-cr';

  // Party-based generation
  partyProfile?: {
    size: number;              // Default: 4
    averageLevel: number;      // Required in party mode
    difficulty: 'easy' | 'medium' | 'hard' | 'deadly'; // Default: 'medium'
  };

  // Direct CR generation
  targetCR?: number;           // Required in direct-cr mode

  // Optional customizations (both modes)
  template?: {
    name?: string;
    creatureType?: string;     // Default: 'humanoid'
    size?: string;             // Default: 'Medium'
    alignment?: string;
    campaignSetting?: string;
  };
}
```

**Transformation Rules**:
- If `targetCR` provided → `generationMode = 'direct-cr'`, `partyProfile = undefined`
- If `partyLevel` provided → `generationMode = 'party'`, `targetCR = undefined`
- If neither provided and interactive mode → prompt user for mode choice
- Apply defaults: `partySize = 4`, `difficulty = 'medium'`, `size = 'Medium'`, `creatureType = 'humanoid'`

## Output Data Model

### GenerationResult
**Source**: Returned by `EnemyGeneratorAgent.generate()`
**Lifecycle**: Ephemeral (exists during command execution, persisted separately to files)
**Purpose**: Complete NPC generation output including stat block and metadata

```typescript
interface GenerationResult {
  statBlock: EnemyStatBlock;      // Complete D&D 5E stat block
  filePath: string;                // Absolute path to v{version}.md
  version: number;                 // Version number (auto-incremented)
  slug: string;                    // URL-friendly name (possibly disambiguated)
  challengeRating: ChallengeRating; // CR breakdown with variance
  metadata: {
    generationTimeMs: number;
    warningCount: number;
  };
}
```

**Display Mapping** (FR-009):
- `statBlock.name` → "Name: {name}"
- `statBlock.type` → "Type: {type}"
- `challengeRating.finalCR` → "CR: {cr}"
- `statBlock.hitPoints` → "HP: {hp}"
- `statBlock.armorClass` → "AC: {ac}"
- `filePath` → "Stat Block: {path}"
- `slug` → Used to construct metadata path
- `metadata.warningCount` → "Balance Warnings: {count}"

## File Storage Model

### Directory Structure
**Location**: `sources/enemies/{slug}/`
**Purpose**: Version-controlled NPC storage with metadata tracking

```text
sources/enemies/
└── {slug}/                    # e.g., goblin-shaman, goblin-shaman-2
    ├── v1.md                  # First version of NPC
    ├── v2.md                  # Second version (if regenerated)
    ├── latest.md              # Symlink/copy to latest version
    └── metadata.json          # Version history and generation params
```

**Slug Disambiguation** (FR-017):
- Base slug derived from NPC name (e.g., "Goblin Shaman" → "goblin-shaman")
- If `sources/enemies/goblin-shaman/` exists → try `goblin-shaman-2`
- If that exists → try `goblin-shaman-3`
- Continue incrementing until unique directory name found
- Algorithm is deterministic (same filesystem state → same slug)

### Metadata File Schema
**File**: `sources/enemies/{slug}/metadata.json`
**Purpose**: Track generation history and parameters for each NPC

```typescript
interface NPCMetadata {
  name: string;                  // Display name (e.g., "Goblin Shaman")
  slug: string;                  // Directory name (e.g., "goblin-shaman-2")
  latestVersion: number;         // Current version number
  totalVersions: number;         // Count of all versions
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp

  versions: Array<{
    version: number;
    createdAt: string;           // ISO 8601 timestamp
    filePath: string;            // Absolute path to v{n}.md
    input: {
      partySize?: number;
      partyLevel?: number;
      difficulty?: string;
      targetCR?: number;
      templateUsed?: string;     // Name from template, if provided
    };
    output: {
      targetCR: number;          // What was requested
      actualCR: number;          // What was generated
      crVariance: number;        // Difference (actualCR - targetCR)
      warningCount: number;
      generationTimeMs: number;
    };
  }>;
}
```

**Persistence** (managed by existing `versionHistory.ts`):
- Metadata automatically updated when `saveEnemy()` is called
- Version history maintained up to 50 versions (automatic cleanup)
- Each version tracks input parameters for reproducibility

## State Transitions

### Command Execution Flow

```
[Start]
  → Parse Arguments
    → Validate Inputs
      → [VALID] Build GenerateEnemyInput
        → Check Slug Collision
          → [COLLISION] Disambiguate Slug
          → [NO COLLISION] Use Base Slug
        → Invoke EnemyGeneratorAgent
          → [SUCCESS] Display Results
            → [End: exit(0)]
          → [FAILURE] Display Error
            → [End: exit(3)]
      → [INVALID] Display Validation Error
        → [End: exit(1)]
```

### Slug Collision Resolution

```
[NPC Name] "Goblin Shaman"
  → Slugify: "goblin-shaman"
    → Check: sources/enemies/goblin-shaman/
      → [EXISTS] Try "goblin-shaman-2"
        → Check: sources/enemies/goblin-shaman-2/
          → [EXISTS] Try "goblin-shaman-3"
          → [NOT EXISTS] Use "goblin-shaman-2"
      → [NOT EXISTS] Use "goblin-shaman"
```

## Relationships

### Command → Agent
```
CommandArguments
  --[validation]--> ValidatedInput
  --[transformation]--> GenerateEnemyInput
  --[invoke]--> EnemyGeneratorAgent.generate()
  --[returns]--> GenerateEnemyOutput
```

### Agent → Storage
```
GenerateEnemyOutput
  --[slug disambiguation]--> UniqueSlug
  --[file write]--> sources/enemies/{slug}/v{version}.md
  --[metadata update]--> sources/enemies/{slug}/metadata.json
```

## Data Flow Diagram

```
User Input (CLI Args / Interactive Prompts)
  ↓
CommandArguments (raw strings)
  ↓ [validation]
ValidatedInput (typed data)
  ↓ [slug check]
UniqueSlug (disambiguated if needed)
  ↓ [agent invocation]
GenerateEnemyOutput (stat block + metadata)
  ↓ [file operations]
File System (sources/enemies/{slug}/)
  ↓ [display]
Console Output (user-facing results)
```

## Validation Rules Summary

| Field | Constraint | Error Code | Error Message |
|-------|-----------|------------|---------------|
| partyLevel | 1-20 | 1 | "Party level must be between 1 and 20" |
| partySize | 1-8 | 1 | "Party size must be between 1 and 8" |
| targetCR | 0-30 | 1 | "CR must be between 0 and 30" |
| difficulty | enum | 1 | "Difficulty must be: easy, medium, hard, deadly" |
| partyData + CR | mutex | 1 | "Cannot provide both party info and direct CR" |
| mode selection | required | 1 | "Must choose party-based or direct CR generation" |

## Edge Cases

### Slug Disambiguation Limit
- **Scenario**: 100+ NPCs with same name exist
- **Behavior**: Continue incrementing (no hard limit)
- **Rationale**: Extremely unlikely; if reached, user likely has bigger organizational issues

### Missing Directory
- **Scenario**: `sources/enemies/` doesn't exist
- **Behavior**: Automatically create entire directory structure (FR-005)
- **Implementation**: `fs.mkdirSync(path, { recursive: true })`

### Concurrent Execution
- **Scenario**: Two `/dnd-npc` commands run simultaneously
- **Behavior**: Atomic file operations prevent corruption; may create `slug-2` vs `slug-3` depending on race
- **Mitigation**: Not a problem (separate NPCs are fine); slug collision check is not transactional

## Data Integrity

**Guarantees**:
- All file writes are atomic (via existing `fileStorage.ts` utilities)
- Metadata always reflects actual file state (updated atomically with version file)
- No orphaned files (temp files cleaned up automatically)
- Version numbers always increment (managed by `versionHistory.ts`)

**Not Guaranteed**:
- Slug uniqueness across concurrent executions (acceptable race condition)
- Rollback of failed generations (files created up to failure point remain; user must manually delete)

## No New Models Required

This feature introduces no new persistent data models. All data structures are transformations or subsets of existing models defined in `src/models/types.ts`:

- `GenerateEnemyInput` (existing)
- `GenerateEnemyOutput` (existing)
- `EnemyStatBlock` (existing)
- `PartyProfile` (existing)
- `EnemyTemplate` (existing)
- `ChallengeRating` (existing)

The command layer only adds ephemeral data structures (`CommandArguments`, `ValidatedInput`) that exist during execution and are never persisted.
