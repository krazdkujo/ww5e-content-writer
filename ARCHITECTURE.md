# Architecture: WW5E Content Writer

**Deterministic D&D 5E Content Generation System**

This document describes the technical architecture, design patterns, and implementation details of the deterministic content agent system.

---

## Table of Contents

- [Overview](#overview)
- [Agent Swarm Pattern](#agent-swarm-pattern)
- [Data Flow](#data-flow)
- [Determinism Guarantees](#determinism-guarantees)
- [File-Based Coordination](#file-based-coordination)
- [Module Architecture](#module-architecture)
- [Quality Gates](#quality-gates)
- [Performance Characteristics](#performance-characteristics)

---

## Overview

### System Purpose

Generate immersive, mechanically accurate D&D 5E content with setting-appropriate tone while maintaining:
- **Determinism**: Identical inputs → identical outputs
- **Traceability**: All content cites sources
- **Mechanical Accuracy**: Game rules never altered by flavor
- **Offline Capability**: Works without network after initial fetch

### Core Architecture Pattern

```
┌──────────────────────────────────────────────────────────┐
│                   Claude Code Runtime                     │
├──────────────────────────────────────────────────────────┤
│                                                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌───────────┐│
│  │ Research Agent  │  │  Flavor Agent   │  │ Validation││
│  │ /dnd.research   │→│  /dnd.flavor    │→│  Agent    ││
│  └─────────────────┘  └─────────────────┘  └───────────┘│
│           ↓                    ↓                   ↓      │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              File System (Coordination)              │ │
│  │  /sources/5etools/*.json  (cache)                   │ │
│  │  *.md                     (generated content)       │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## Agent Swarm Pattern

### Principles

1. **Single Responsibility**: Each agent does one thing well
2. **File-Based Communication**: Agents coordinate through file I/O, not direct calls
3. **Explicit Contracts**: Clear input/output specifications
4. **Stateless Execution**: No shared state between runs
5. **Deterministic Operations**: Same inputs always produce same outputs

### Agent Definitions

#### Research Agent (`/dnd.research`)

**Responsibility**: Fetch D&D data from 5e.tools, cache locally

**Input**:
- Entity name (e.g., "vampire")
- Optional category (monsters/spells/items)
- Optional flags (--force-refetch)

**Output**:
- `/sources/5etools/{category}/{entity}.json` (cached data)
- `/sources/5etools/{category}/{entity}.meta.json` (metadata)
- `{entity}-research.md` (research document)

**Contract**: [contracts/research-agent.md](specs/001-deterministic-agents/contracts/research-agent.md)

---

#### Flavor Agent (`/dnd.flavor`)

**Responsibility**: Apply setting-appropriate tone while preserving mechanics

**Input**:
- Content file path (stat block with source citation)
- Optional setting document path
- Optional output path

**Output**:
- Flavored content file with:
  - Appearance description
  - Behavior notes
  - Lair description (if applicable)
  - Original stat block (unchanged)

**Guarantees**:
- All mechanical values preserved exactly
- Content policy compliance
- Mechanical preservation validated

**Contract**: [contracts/flavor-agent.md](specs/001-deterministic-agents/contracts/flavor-agent.md)

---

#### Validation Agent (`/dnd.validate`)

**Responsibility**: Run quality gates before commit

**Input**:
- Content file path
- Optional --strict flag

**Output**:
- Validation report (pass/fail)
- Exit code (0=pass, 1=errors, 3=warnings in strict mode)

**Checks**:
- Citation resolution
- Mechanical correctness
- Cross-reference integrity
- Verification marker completeness

---

### Agent Coordination Flow

```
User → /dnd.research vampire
         ↓
      Cache vampire.json + metadata
         ↓
      Generate vampire-research.md
         ↓
User creates vampire-lord.md manually
         ↓
User → /dnd.flavor vampire-lord.md --setting gothic-horror.md
         ↓
      Read vampire-lord.md
         ↓
      Validate source citation exists
         ↓
      Read gothic-horror.md
         ↓
      Extract mechanics
         ↓
      Apply tone
         ↓
      Validate mechanics unchanged
         ↓
      Write vampire-lord-flavored.md
         ↓
User → /dnd.validate vampire-lord-flavored.md
         ↓
      Check all quality gates
         ↓
      Report pass/fail
         ↓
User → git commit
         ↓
      Pre-commit hook runs /dnd.validate
         ↓
      Commit allowed if validation passes
```

---

## Data Flow

### Fetch & Cache Flow

```
5e.tools (web)
    ↓
GitHub JSON Mirror (priority 1)
    ↓ (if available)
Local Cache Check
    ↓ (cache miss)
Fetch from GitHub
    ↓
Validate with Zod
    ↓
Calculate SHA256 hash
    ↓
Acquire file lock (proper-lockfile)
    ↓
Write entity.json + entity.meta.json atomically
    ↓
Release lock
    ↓
Generate research.md
```

### Flavor Application Flow

```
Read content-file
    ↓
Extract source citation
    ↓
Resolve citation → cache file path
    ↓
Read cache file
    ↓
Extract mechanical data (pre-flavor)
    ↓
Read setting document (if provided)
    ↓
Apply tone:
  - Generate appearance
  - Generate behavior
  - Generate lair (if applicable)
    ↓
Build flavored content
    ↓
Extract mechanical data (post-flavor)
    ↓
Compare pre/post mechanics
    ↓ (if identical)
Validate content policy
    ↓ (if compliant)
Write output file
```

### Validation Flow

```
Read content file
    ↓
┌──────────────────┐
│ Citation Check   │ → Verify all Source: paths exist
├──────────────────┤
│ Marker Check     │ → No [NEEDS_VERIFICATION] markers
├──────────────────┤
│ Mechanics Check  │ → CR, modifiers, proficiency correct
├──────────────────┤
│ Cross-Ref Check  │ → Spell/monster/item names resolve
└──────────────────┘
    ↓
Aggregate results
    ↓
Report pass/fail with details
```

---

## Determinism Guarantees

### Sources of Non-Determinism (Eliminated)

1. **Network Variability**
   - Eliminated: Cache-first strategy, pinned GitHub commit
   - Guarantee: Same entity always fetches same data

2. **Timestamps in Filenames**
   - Eliminated: Timestamps only in metadata, never in content paths
   - Guarantee: Filenames deterministic based on entity name only

3. **AI Model Variance**
   - Eliminated: Tone application uses rule-based patterns, not free-form generation
   - Guarantee: Same setting + content always produces same flavor

4. **Concurrent Write Conflicts**
   - Eliminated: File locking with proper-lockfile, atomic operations
   - Guarantee: No corruption from parallel execution

5. **Schema Drift**
   - Eliminated: Schema version in metadata, compatibility checking
   - Guarantee: Detects incompatible changes, triggers re-fetch

### Verification Method

```typescript
// Determinism test
const run1 = await runWorkflow(inputs);
const run2 = await runWorkflow(inputs);

const hash1 = calculateSHA256(run1);
const hash2 = calculateSHA256(run2);

assert(hash1 === hash2); // Must pass
```

---

## File-Based Coordination

### Why File-Based?

1. **Version Control**: All coordination visible in git
2. **Debugging**: Inspect intermediate results easily
3. **Auditability**: Complete trail of what was generated and when
4. **Statelessness**: No in-memory shared state between agents
5. **Composability**: Mix and match agents in any order

### File Types

| File Type | Purpose | Deterministic | Versioned |
|-----------|---------|---------------|-----------|
| `.json` (cache) | D&D entity data | Yes | No (ignored) |
| `.meta.json` | Cache metadata | Partially | No (ignored) |
| `.md` (research) | Research documents | Yes | Yes |
| `.md` (content) | Generated content | Yes | Yes |
| `.md` (setting) | Tone guidelines | Yes | Yes |

### Cache Structure

```
sources/5etools/
├── monsters/
│   ├── vampire.json          # D&D data (deterministic)
│   ├── vampire.meta.json     # Hash, timestamp, source URL
│   ├── goblin.json
│   └── goblin.meta.json
├── spells/
│   ├── fireball.json
│   └── fireball.meta.json
└── items/
    ├── bag-of-holding.json
    └── bag-of-holding.meta.json
```

**Cache Files** are gitignored because:
- Large (hundreds of KB each)
- Easily regenerated from 5e.tools
- Not human-editable

**Metadata Files** track:
```json
{
  "sourceUrl": "https://github.com/ariestae/5etools/.../monsters.json",
  "fetchTimestamp": "2025-11-20T10:30:00.000Z",
  "contentHash": "sha256_hex_string",
  "fetchingAgent": "/dnd.research",
  "schemaVersion": "1.0.0",
  "fetchMethod": "github"
}
```

---

## Module Architecture

### Layered Design

```
┌─────────────────────────────────────────────────────┐
│           Slash Commands (Agent Entry Points)        │
│  .claude/commands/dnd-research.md                    │
│  .claude/commands/dnd-flavor.md                      │
│  .claude/commands/dnd-validate.md                    │
└───────────────────┬─────────────────────────────────┘
                    │ orchestrates
┌───────────────────▼─────────────────────────────────┐
│                 Business Logic                       │
│  src/fetch/      - Data fetching strategies          │
│  src/flavor/     - Tone application engine           │
│  src/validation/ - Quality gate checks               │
└───────────────────┬─────────────────────────────────┘
                    │ uses
┌───────────────────▼─────────────────────────────────┐
│               Infrastructure                         │
│  src/cache/      - Cache read/write, integrity      │
│  src/utils/      - File locking, hashing, citations │
│  src/schemas/    - Zod validation schemas            │
└─────────────────────────────────────────────────────┘
```

### Module Responsibilities

#### `src/schemas/`
- **Purpose**: Zod schemas for D&D entities and metadata
- **Key Files**:
  - `base-entity-schema.ts` - Common fields (name, source, page)
  - `monster-schema.ts` - Monster-specific fields
  - `spell-schema.ts` - Spell-specific fields
  - `metadata-schema.ts` - Cache metadata structure

#### `src/fetch/`
- **Purpose**: Data fetching strategies
- **Key Files**:
  - `github-fetcher.ts` - Fetch from GitHub JSON mirror
  - `playwright-scraper.ts` - Fallback web scraping
  - `fetch-orchestrator.ts` - Priority: cache → GitHub → scrape

#### `src/cache/`
- **Purpose**: Cache management with integrity
- **Key Files**:
  - `cache-writer.ts` - Atomic cache writes with locking
  - `cache-reader.ts` - Cache reads with validation
  - `integrity-checker.ts` - Hash-based corruption detection
  - `version-checker.ts` - Schema version compatibility

#### `src/flavor/`
- **Purpose**: Tone application while preserving mechanics
- **Key Files**:
  - `setting-parser.ts` - Extract tone from setting documents
  - `mechanics-extractor.ts` - Extract mechanical values
  - `tone-applicator.ts` - Apply tone (gothic/comedic/heroic/neutral)
  - `mechanics-validator.ts` - Ensure mechanics unchanged
  - `policy-validator.ts` - Content policy compliance

#### `src/validation/`
- **Purpose**: Quality gate checks
- **Key Files**:
  - `citation-validator.ts` - Verify citations resolve
  - `mechanics-validator.ts` - Check CR, modifiers, proficiency
  - `cross-reference-validator.ts` - Verify spell/monster/item names

#### `src/utils/`
- **Purpose**: Shared utilities
- **Key Files**:
  - `cache.ts` - SHA256 hashing
  - `file-lock.ts` - File locking with stale detection
  - `timestamps.ts` - Deterministic timestamp handling
  - `hash-compare.ts` - SHA256 comparison for determinism tests
  - `citations.ts` - Path resolution and sanitization

---

## Quality Gates

### Pre-Commit Hook Pipeline

```powershell
# .specify/scripts/hooks/pre-commit.ps1

Get staged .md files
    ↓
For each file:
  Skip if non-content (README, specs, docs)
    ↓
  Run /dnd.validate --strict
    ↓
  Collect errors
    ↓
If any errors:
  Block commit
  Show error details
Else:
  Allow commit
```

### Validation Checks

#### 1. Citation Resolution
```typescript
// All Source: citations must resolve to files
const citations = extractCitations(content);
for (const citation of citations) {
  const resolved = resolvePath(citation);
  assert(fileExists(resolved));
}
```

#### 2. Mechanical Correctness
```typescript
// Ability modifiers: (score - 10) / 2
const expectedMod = Math.floor((score - 10) / 2);
assert(actualMod === expectedMod);

// Proficiency by CR
const proficiency = calculateProficiencyBonus(cr);
assert(actualProficiency === proficiency);
```

#### 3. Cross-Reference Integrity
```typescript
// Spell/monster/item names must resolve
const references = extractReferences(content);
for (const ref of references) {
  assert(entityExists(ref.name, ref.type));
}
```

#### 4. Verification Completeness
```typescript
// No unresolved markers
const markers = content.match(/\[NEEDS_VERIFICATION.*?\]/g);
assert(markers === null || markers.length === 0);
```

---

## Performance Characteristics

### Latency Targets

| Operation | Cached | Uncached | Notes |
|-----------|--------|----------|-------|
| Research Agent | <100ms | 2-30s | GitHub: ~2s, Scrape: ~30s |
| Flavor Agent | 1-3s | N/A | All operations use cache |
| Validation Agent | <500ms | N/A | File I/O + regex |
| Cache Read | <25ms | N/A | File read + hash + validation |
| Cache Write | <100ms | 2-30s | Includes fetch time |

### Optimization Strategies

1. **Cache-First**: Always check cache before fetching
2. **Parallel Fetching**: Different entities can be fetched concurrently
3. **Lazy Validation**: Only validate schemas on write and first read
4. **File Locking**: Prevent redundant fetches from parallel agents
5. **HAR Caching**: Playwright caches HTTP responses for offline replay

### Scalability

- **Cache Size**: ~500 entities × 50KB = ~25MB (reasonable)
- **Concurrent Agents**: Limited to 3 by constitution (prevents resource exhaustion)
- **Network**: Only needed for initial fetch, then fully offline
- **Memory**: Minimal (file-based, no in-memory caching)

---

## Security Considerations

### Input Sanitization

```typescript
// Entity names sanitized to prevent path traversal
function sanitizeEntityName(name: string): string {
  return name.toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-');
}

// Prevents: /dnd.research ../../../etc/passwd
```

### Cache Integrity

- **Hash Verification**: SHA256 detects tampering
- **Advisory Locking**: Prevents accidental corruption (not cryptographic security)
- **Schema Validation**: Zod prevents injection via crafted JSON

### Content Policy

- **Setting Enforcement**: Flavor agent validates against forbidden elements
- **Audience Ratings**: Checks content appropriateness
- **Explicit Failure**: Never silently "fixes" policy violations

---

## Extension Points

### Adding New Entity Types

1. Create schema in `src/schemas/{type}-schema.ts`
2. Update `fetch-orchestrator.ts` to handle new category
3. Update `mechanics-extractor.ts` if mechanics differ
4. Update validation rules if needed
5. Add template to `.specify/templates/{type}-template.md`

### Adding New Tones

1. Create setting document in `examples/settings/{tone}.md`
2. Update `tone-applicator.ts` with new tone patterns
3. Test mechanical preservation with new tone
4. Document in README and quickstart

### Adding New Validation Rules

1. Create validator in `src/validation/{rule}-validator.ts`
2. Update `/dnd.validate` command to run new check
3. Update pre-commit hook if needed
4. Document in contracts

---

## Design Decisions

### Why Markdown for Commands?

- Version control friendly
- Human-readable instructions
- Self-documenting
- Claude Code native format

### Why File Locking Instead of Database?

- Simpler (no server process)
- Version control friendly
- Cross-platform (proper-lockfile)
- Sufficient for 3-agent concurrency limit

### Why Zod Instead of JSON Schema?

- TypeScript type inference
- Better developer experience
- Composability (extend/merge schemas)
- Runtime validation with compile-time types

### Why GitHub Mirror Instead of Direct Scraping?

- Faster (direct JSON access)
- More reliable (no JavaScript execution)
- Deterministic (pinned commit SHA)
- Respectful (reduces 5e.tools server load)

---

## Future Enhancements (Not Implemented)

1. **Distributed Cache**: Share cache across team via Git LFS
2. **Automatic Re-Fetch**: Scheduled updates from 5e.tools
3. **Cache Compression**: Gzip JSON files to reduce storage
4. **Batch Operations**: Process multiple entities in parallel
5. **Web UI**: Browser-based interface for non-technical users

---

## References

- **Feature Spec**: [specs/001-deterministic-agents/spec.md](specs/001-deterministic-agents/spec.md)
- **Data Model**: [specs/001-deterministic-agents/data-model.md](specs/001-deterministic-agents/data-model.md)
- **Agent Contracts**: [specs/001-deterministic-agents/contracts/](specs/001-deterministic-agents/contracts/)
- **Constitution**: [.specify/memory/constitution.md](.specify/memory/constitution.md)

---

**Architecture Version**: 1.0.0 (2025-11-20)
