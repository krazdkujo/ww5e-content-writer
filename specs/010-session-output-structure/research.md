# Research: Session Output Structure

**Feature**: 010-session-output-structure
**Date**: 2025-11-25

## Research Questions

### 1. How should stat blocks be resolved for session enemies?

**Decision**: Hybrid approach - check cache first, then invoke `/dnd-npc` workflow

**Rationale**:
- Constitution Principle I requires all D&D content derive from 5e.tools data cached locally
- The `/dnd-npc` command already integrates with `EnemyGeneratorAgent` which handles CR calculation and stat block generation
- Using cached data when available reduces generation time and ensures consistency

**Alternatives Considered**:
1. Always generate fresh stat blocks via `/dnd-npc` - Rejected: unnecessary overhead for standard monsters
2. Only use cached data, fail on missing - Rejected: limits creative session prompts
3. Embed stat block generation in session command - Rejected: violates single-responsibility principle

**Implementation**:
```typescript
// Pseudo-code for statBlockResolver.ts
async function resolveStatBlock(entityName: string, cr: number): Promise<StatBlock> {
  // 1. Check cache first
  const cached = await checkCache(`sources/5etools/monsters/${slugify(entityName)}.json`);
  if (cached && crMatches(cached, cr)) {
    return formatStatBlock(cached);
  }

  // 2. Generate via EnemyGeneratorAgent
  const agent = new EnemyGeneratorAgent();
  const result = await agent.generate({
    targetCR: cr,
    template: { name: entityName }
  });
  return result.statBlock;
}
```

### 2. What slug generation pattern should be used?

**Decision**: Extract existing pattern from `npc.ts` into reusable utility

**Rationale**:
- NPC command already implements filesystem-safe slug generation (`npc.ts:67-82`)
- Consistent slug format across project maintains predictable file paths
- Pattern handles: lowercase, spaces to hyphens, special character removal, collision disambiguation

**Source Reference**:
```typescript
// From src/commands/npc.ts:67-82
function findUniqueSlug(baseName: string): string {
  const baseSlug = baseName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

  let slug = baseSlug;
  let suffix = 2;

  while (existsSync(join('sources/enemies', slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}
```

**Enhancement for Sessions**:
- Truncate to 50 characters max (spec requirement)
- Add hash suffix for uniqueness when truncating
- Target directory: `sessions/` instead of `sources/enemies/`

### 3. What content should appear in dm-notes.md?

**Decision**: Consolidate DM-relevant content from multiple session generation outputs

**Rationale**:
- Spec requires "at least 3 categories of DM-only information" (SC-003)
- Existing `SessionOutline` already generates `dmNotes`, `locationOverview`, and named entities
- Separating this content protects spoilers from the main session document

**Content Sources**:

| Category | Source in SessionOutline | DM Notes Section |
|----------|--------------------------|------------------|
| Pacing Guidance | `dmNotes.pacingAdjustments` | Session Management |
| Alternative Paths | `dmNotes.alternativePaths` | Contingencies |
| Backup Encounters | `dmNotes.backupEncounters` | Contingencies |
| Location History | `locationOverview.historyHint` | Setting Background |
| Hidden Information | `locationOverview.environmentalFeatures` (mechanical notes) | Secrets & Discoveries |
| NPC Motivations | `encounter.namedEntities` with roles/descriptors | Character Notes |
| Plot Hooks | Generated from theme context | Future Connections |

**Template Structure**:
```markdown
# DM Notes: {Session Title}

## Setting Background
{Location history, atmosphere, world context}

## Character Notes
{NPC motivations, hidden agendas, faction relationships}

## Secrets & Discoveries
{Hidden information players may uncover, investigation triggers}

## Session Management
{Pacing advice, timing adjustments}

## Contingencies
{Alternative approaches, backup encounters, failure states}

## Future Connections
{Plot hooks, unresolved threads, sequel potential}
```

### 4. How should file output be coordinated?

**Decision**: New `sessionOutputWriter.ts` service orchestrates all writes atomically

**Rationale**:
- Single point of coordination prevents partial folder creation on errors
- Enables rollback if any file write fails
- Separates output concerns from generation logic

**Flow**:
```
sessionOutputWriter.writeSession(outline: SessionOutline, outputPath?: string)
├── 1. Generate slug from outline.title or outputPath
├── 2. Create session folder: sessions/{slug}/
├── 3. Write session.md (main document)
├── 4. Write dm-notes.md (DM content)
├── 5. For each combat encounter:
│   └── resolveStatBlock() → write to enemies/{enemy-slug}.md
├── 6. Write README.md (index with links)
└── 7. Return SessionFolder metadata
```

**Error Handling**:
- Create temp directory first
- Write all files to temp
- Atomic rename to final location on success
- Clean up temp on failure

### 5. How does the `--quick` flag interact with folder output?

**Decision**: `--quick` continues to output to terminal only; folder output is the default for non-quick mode

**Rationale**:
- Spec notes: "The `--quick` flag behavior may output to terminal without folder creation (existing behavior preserved)"
- Quick mode is for rapid prototyping; full folder output is for session prep
- Maintains backward compatibility with existing workflows

**Behavior Matrix**:

| Mode | --output flag | Result |
|------|---------------|--------|
| Quick | Not provided | Terminal output only |
| Quick | Provided | Creates folder at specified path |
| Interactive | Not provided | Creates folder with auto-generated name |
| Interactive | Provided | Creates folder at specified path |
| CLI args | Not provided | Creates folder with auto-generated name |
| CLI args | Provided | Creates folder at specified path |

### 6. What is the existing session output format?

**Finding**: `sessionGenerator.ts:587-665` contains `formatSessionOutput()` which renders markdown

**Key Sections in Current Output**:
- Header with theme, party, duration, focus
- Location overview (if present)
- Encounters with areas, flavor text, named entities
- Intensity curve
- Resource management
- DM notes
- Generation metadata

**Changes Required**:
- Remove DM notes from main session.md (move to dm-notes.md)
- Add references to enemy stat block files
- Simplify main document for player-facing content

### 7. How are enemies currently referenced in sessions?

**Finding**: `sessionGenerator.ts:421-471` generates `namedEntities` for combat/roleplay encounters

**Current Structure** (from `NamedEntity.ts`):
```typescript
interface NamedEntity {
  name: string;
  title?: string;
  descriptor: string;
  category: EntityCategory;
  role: EntityRole;
}
```

**Integration Point**: Named entities have names but no stat block references. The new `statBlockResolver.ts` will:
1. Extract enemy names from `encounter.namedEntities` where `encounter.type === 'combat'`
2. Resolve or generate stat blocks for each unique name
3. Store in `enemies/` folder
4. Update encounter references to link to stat block files

## Technology Best Practices

### TypeScript File Writing

- Use `fs/promises` for async operations
- Use `path.join()` for cross-platform paths
- Validate directory existence before writes
- Handle ENOENT and EEXIST errors gracefully

### Markdown Generation

- Use template literals for multi-line content
- Maintain consistent heading hierarchy
- Use relative links for cross-file references
- Escape special characters in user-provided content

## Dependencies Verified

- `EnemyGeneratorAgent` from `src/agents/enemyGenerator.ts` - available
- `formatSessionOutput` from `src/services/sessionGenerator.ts` - available
- `generateLocationOverview` from `src/services/locationGenerator.ts` - available
- File system utilities in `src/utils/fileStorage.ts` - available

## Risks Identified

1. **Long enemy names**: May exceed filename limits
   - Mitigation: Apply same truncation logic as session folder names

2. **Duplicate enemy names across encounters**: Could overwrite stat blocks
   - Mitigation: Collect all unique enemies before writing

3. **EnemyGeneratorAgent failures**: May block session output
   - Mitigation: Write partial session with warning; placeholder for missing stat blocks
