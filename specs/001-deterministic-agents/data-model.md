# Data Model: Deterministic Content Agents

**Feature**: 001-deterministic-agents
**Date**: 2025-11-19
**Source**: Extracted from [spec.md](./spec.md) and [research.md](./research.md)

## Overview

This data model defines the entities, relationships, and validation rules for the deterministic D&D content agent system. All entities are stored as JSON files with accompanying metadata to ensure determinism, offline capability, and mechanical accuracy.

---

## Core Entities

### 1. Cached Source Entity

**Description**: D&D content fetched from 5e.tools and cached locally in `/sources/5etools/`.

**Storage Location**: `/sources/5etools/{category}/{entity-name}.json`

**Categories**:
- `monsters/` - Creature stat blocks
- `spells/` - Spell descriptions
- `items/` - Magic items and equipment
- `classes/` - Character classes
- `races/` - Player races
- `backgrounds/` - Character backgrounds
- `feats/` - Feats and abilities

**Common Fields** (from research - all 5e.tools entities):
```typescript
interface Base5eEntity {
  name: string;                    // Entity name (e.g., "Vampire")
  source: string;                  // Source abbreviation (e.g., "MM", "PHB")
  page?: number;                   // Page number in source book
  _copy?: {                        // Optional reference to copied entity
    name: string;
    source: string;
  };
}
```

**Monster-Specific Fields**:
```typescript
interface Monster extends Base5eEntity {
  size: 'T' | 'S' | 'M' | 'L' | 'H' | 'G';
  type: string | {
    type: string;
    tags?: string[];
  };
  ac: Array<number | { ac: number; from?: string[] }>;
  hp: {
    average?: number;
    formula?: string;
    special?: string;
  };
  speed: Record<string, number | string>;
  str: number;  // Strength score
  dex: number;  // Dexterity score
  con: number;  // Constitution score
  int: number;  // Intelligence score
  wis: number;  // Wisdom score
  cha: number;  // Charisma score
  passive: number;  // Passive perception
  cr: number | string;  // Challenge rating
  trait?: Array<{ name: string; entries: string[] }>;
  action?: Array<{ name: string; entries: string[] }>;
  legendary?: Array<{ name: string; entries: string[] }>;
}
```

**Spell-Specific Fields**:
```typescript
interface Spell extends Base5eEntity {
  level: number;  // 0-9 (0 = cantrip)
  school: 'A' | 'C' | 'D' | 'E' | 'I' | 'N' | 'T' | 'V';  // Abjuration, Conjuration, etc.
  time: Array<{ number: number; unit: string }>;
  range: { type: string; distance?: { type: string; amount: number } };
  components: { v?: boolean; s?: boolean; m?: string | { text: string } };
  duration: Array<{ type: string; duration?: { type: string; amount: number } }>;
  entries: string[];
  classes: { fromClassList: Array<{ name: string; source: string }> };
}
```

**Item-Specific Fields**:
```typescript
interface Item extends Base5eEntity {
  type: string;  // Weapon, armor, potion, wondrous item, etc.
  rarity: 'none' | 'common' | 'uncommon' | 'rare' | 'very rare' | 'legendary' | 'artifact';
  weight?: number;
  value?: number;  // In copper pieces
  entries: string[];
}
```

**Validation Rules** (enforced via Zod):
- `name`: Required, 1-100 characters
- `source`: Required, valid source abbreviation
- `page`: Optional, positive integer
- Monster `cr`: Must be valid CR (0, 1/8, 1/4, 1/2, 1-30)
- Ability scores: Must be 1-30
- Spell `level`: Must be 0-9

**Relationships**:
- Monster traits may reference spells (e.g., "Innate Spellcasting" trait lists spells)
- Items may grant abilities that reference spells or monster traits
- Classes reference spells available to that class

---

### 2. Source Metadata

**Description**: Metadata file accompanying each cached entity to ensure determinism and detect corruption.

**Storage Location**: `/sources/5etools/{category}/{entity-name}.meta.json`

**Schema**:
```typescript
interface SourceMetadata {
  sourceUrl: string;               // Original 5e.tools URL or GitHub JSON path
  fetchTimestamp: string;          // ISO 8601 timestamp of fetch
  contentHash: string;             // SHA256 hash of entity JSON content
  fetchingAgent: string;           // Command/agent that fetched (e.g., "/dnd.research")
  schemaVersion: string;           // Schema version for compatibility (e.g., "1.0.0")
  fetchMethod: 'github' | 'scrape'; // How data was acquired
  harCacheFile?: string;           // Optional: path to HAR cache if scraped
}
```

**Validation Rules**:
- `sourceUrl`: Required, valid URL
- `fetchTimestamp`: Required, valid ISO 8601 string
- `contentHash`: Required, 64-character hex string (SHA256)
- `fetchingAgent`: Required, starts with `/`
- `schemaVersion`: Required, semantic version format (X.Y.Z)
- `fetchMethod`: Required, either 'github' or 'scrape'

**Purpose**:
- Detect cache corruption by comparing current hash to stored hash
- Enable cache invalidation when schema versions change
- Audit trail for debugging fetch issues
- Identify re-fetch candidates (old timestamps)

---

### 3. Research Document

**Description**: Markdown document output by research agent containing citations to cached sources.

**Storage Location**: `specs/{feature-number}/{entity-name}-research.md` or user-specified path

**Schema**:
```markdown
# Research: {Entity Name}

**Topic**: {entity-name}
**Date**: {YYYY-MM-DD}
**Agent**: /dnd.research

## Sources

- Source: /sources/5etools/{category}/{entity-name}.json
- Fetched: {timestamp}
- Schema Version: {version}

## Mechanics Summary

{Extracted mechanical details: AC, HP, abilities, spells, etc.}

## Lore Summary

{Extracted lore: appearance, behavior, habitat, variants}

## Variants

{List of related entities found during research}

## Cross-References

{List of spells, abilities, items referenced by this entity}
```

**Validation Rules**:
- All `Source:` citations must resolve to existing files in `/sources/`
- Must include at least one source citation
- Mechanical details must match cached JSON data
- Cross-references must be valid entity names

**Purpose**:
- Human-readable summary of cached data
- Explicit citation trail for generated content
- Input for downstream agents (flavor, stat block generation)

---

### 4. Setting Document

**Description**: User-authored markdown file defining campaign tone guidelines for flavor agent.

**Storage Location**: User-specified (e.g., `settings/gothic-horror.md`)

**Schema**:
```markdown
# Setting: {Setting Name}

**Tone Descriptors**: {e.g., dark, ominous, gothic, gritty}
**Target Audience**: {e.g., PG-13, R-rated, family-friendly}
**Content Policy**: {Guidelines for objectionable content}

## Voice Guidelines

{Examples of appropriate language and phrasing}

**Example - Gothic Horror**:
- Use: "Its eyes burn with unholy hunger"
- Avoid: "Its eyes glow red"

**Example - Comedic Fantasy**:
- Use: "The vampire dramatically swooshes its cape"
- Avoid: "The vampire moves with supernatural grace"

## Forbidden Elements

{List of content to avoid, e.g., excessive gore, sexual content}
```

**Validation Rules**:
- Must include tone descriptors
- Must include voice guidelines with examples
- Content policy section required
- Audience rating required

**Purpose**:
- Input for flavor agent to apply consistent tone
- Content policy compliance checking
- Ensures all generated content matches campaign identity

---

### 5. Flavored Content

**Description**: D&D content (stat blocks, locations, items) enhanced with narrative flavor text.

**Storage Location**: User-specified output path

**Schema**: Follows existing D&D templates (`monster-template.md`, `spell-template.md`) with added flavor sections

**Example (Monster)**:
```markdown
# {Monster Name}

**Source**: /sources/5etools/monsters/{name}.json
**Setting**: {setting-document-path}
**Flavor Applied**: {timestamp}

## Appearance

{Tone-appropriate description}

## Behavior

{Tone-appropriate description}

## Lair Description

{Tone-appropriate description}

## Stat Block

{Unmodified mechanical data from cache}

**Armor Class**: {value}
**Hit Points**: {value} ({formula})
**Speed**: {values}

{... all mechanical details preserved exactly as cached ...}
```

**Validation Rules**:
- All mechanical values must match source cache file exactly
- Must include setting document citation
- Flavor sections must not contradict established lore
- Must include both source citation and setting citation

**State Transitions**:
1. **Raw Cache Data** → Flavor Agent → **Flavored Draft**
2. **Flavored Draft** → Validation Hooks → **Approved Content** (if passes)
3. **Approved Content** → Version Control → **Published Content**

---

## Entity Relationships

```
5e.tools (external)
    ↓ fetch
Cached Source Entity (.json)
    ↓ accompanies
Source Metadata (.meta.json)
    ↓ read by
Research Agent (/dnd.research)
    ↓ outputs
Research Document (.md)
    ↓ read by
Flavor Agent (/dnd.flavor)
    ↓ reads
Setting Document (.md)
    ↓ outputs
Flavored Content (.md)
    ↓ validated by
Pre-commit Hooks
    ↓ commits to
Version Control
```

---

## Validation Pipeline

### Cache Write Validation
1. Lock file with `proper-lockfile`
2. Fetch data from 5e.tools (GitHub or scrape)
3. Validate JSON against Zod schema
4. Calculate SHA256 hash
5. Write entity JSON + metadata JSON atomically
6. Release lock

### Cache Read Validation
1. Read entity JSON + metadata JSON
2. Recalculate SHA256 hash
3. Compare to stored hash in metadata
4. If mismatch → report corruption, optionally re-fetch
5. Validate JSON against Zod schema (catches schema version drift)
6. Return validated, typed entity

### Content Validation (Pre-commit Hook)
1. Extract all citations from generated content
2. Verify cited files exist in `/sources/`
3. For flavored content: compare mechanical values to source cache
4. Verify no `[NEEDS_VERIFICATION]` markers remain
5. Check cross-references resolve to actual entities
6. Pass/fail commit based on validation results

---

## Schema Versioning

**Current Version**: `1.0.0`

**Version Compatibility Rules**:
- MAJOR: Breaking schema changes (e.g., rename `name` → `title`)
  - Cached entities with old MAJOR version must be re-fetched
- MINOR: Additive changes (e.g., add optional `alignment` field)
  - Cached entities with old MINOR version can be used but may lack new fields
- PATCH: Clarifications, bug fixes (e.g., fix typo in enum)
  - Fully backward compatible

**Migration Strategy**:
When schema version changes, agents should:
1. Check cached entity's `schemaVersion` in metadata
2. If MAJOR mismatch → re-fetch required
3. If MINOR mismatch → warn user about missing fields
4. If PATCH mismatch → no action needed

---

## Data Integrity Guarantees

### Determinism
- Identical cache files → identical research output
- Identical research + setting → identical flavored content
- Re-execution produces byte-for-byte identical outputs

### Offline Capability
- After initial fetch, all operations use only local cache
- Network unavailable → agents continue using cached data
- No silent re-fetching without explicit user command

### Mechanical Accuracy
- Flavor agent never modifies cached mechanical values
- All stat calculations (CR, ability modifiers) validated by hooks
- Source citations enable auditing and debugging

### Corruption Detection
- SHA256 hashes detect tampering or partial writes
- Schema validation catches malformed JSON
- Lock files prevent concurrent write corruption
- Stale lock detection prevents deadlocks from crashes

---

## Performance Characteristics

**Cache Write**:
- GitHub fetch: 500ms-2s (network + JSON parse)
- Scrape fetch: 5s-30s (Playwright + page load + HAR cache)
- Lock acquisition: <100ms (typical), max 60s (with retries)
- Hash calculation: <10ms for typical entity
- JSON write: <50ms

**Cache Read**:
- File read: <10ms
- Hash validation: <10ms
- Schema validation (Zod): 0.1-1ms
- Total: <25ms per entity

**Research Agent**:
- Cached: <100ms (read cache + write research.md)
- Uncached: 5s-30s (fetch + cache + write)

**Flavor Agent**:
- 1s-5s (read cache + read setting + apply tone + write output)

**Target**: Sub-5s for cached workflows, sub-30s for uncached

---

## Security Considerations

### Input Validation
- Entity names sanitized to prevent path traversal (`../` blocked)
- URLs validated against allowed domains (5e.tools, GitHub)
- File paths must be within project directory

### Cache Integrity
- Hash verification prevents malicious cache modification
- Schema validation prevents injection attacks via crafted JSON
- Advisory file locking (not cryptographic security)

### Content Policy
- Setting documents define content boundaries
- Flavor agent validates against setting's forbidden elements
- Pre-commit hooks enforce content policy compliance

---

## Future Extensions

**Potential Additions** (not in scope for this feature):
- Spell cache entities (currently only monsters/items)
- Versioned cache (keep historical versions for rollback)
- Distributed cache (shared across team via Git LFS)
- Automatic re-fetch scheduling (weekly updates from 5e.tools)
- Cache compression (gzip JSON files to reduce storage)
