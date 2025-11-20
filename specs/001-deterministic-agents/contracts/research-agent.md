# Research Agent Contract

**Agent**: `/dnd.research`
**Version**: 1.0.0
**Feature**: 001-deterministic-agents

## Purpose

Fetch D&D 5E content from 5e.tools (via GitHub JSON or Playwright scraping), cache it locally with metadata for determinism, and output a human-readable research document with citations.

---

## Input Contract

### Command Syntax
```bash
/dnd.research <entity-name> [--category <category>] [--force-refetch]
```

### Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `entity-name` | string | Yes | Name of D&D entity to research | `vampire`, `fireball`, `bag-of-holding` |
| `--category` | enum | No | Entity category (auto-detected if omitted) | `monsters`, `spells`, `items` |
| `--force-refetch` | boolean | No | Re-fetch even if cache exists | Flag only |

### Category Auto-Detection

If `--category` is omitted, agent searches categories in this order:
1. `monsters/`
2. `spells/`
3. `items/`
4. `classes/`
5. `races/`
6. `backgrounds/`
7. `feats/`

Returns first match found. If entity exists in multiple categories, warns user and prompts for disambiguation.

### Validation Rules

- `entity-name`: Must be non-empty, alphanumeric + hyphens only (no path traversal)
- `entity-name`: Normalized to lowercase with spaces replaced by hyphens
- `--category`: If provided, must be one of the valid categories listed above

---

## Output Contract

### Success Case

**Produces Two Files**:

1. **Cached Entity**: `/sources/5etools/{category}/{entity-name}.json`
   - Contains raw D&D data from 5e.tools
   - Validated against Zod schema for that entity type
   - Readable, formatted JSON (2-space indent)

2. **Entity Metadata**: `/sources/5etools/{category}/{entity-name}.meta.json`
   - Contains metadata per `SourceMetadata` schema in data-model.md
   - Includes SHA256 hash, fetch timestamp, source URL, schema version

**Produces One Markdown File**:

3. **Research Document**: `{entity-name}-research.md` (in current working directory or user-specified path)
   - Format per Research Document schema in data-model.md
   - Includes citations to cached files
   - Human-readable mechanical and lore summaries

**Console Output**:
```
[Research Agent] Searching for "vampire"...
[Research Agent] Found in category: monsters
[Research Agent] Cache miss - fetching from GitHub...
[Research Agent] Fetched from: https://github.com/ariestae/5etools/.../monsters.json
[Research Agent] Validated schema: Monster v1.0.0
[Research Agent] Cached to: /sources/5etools/monsters/vampire.json
[Research Agent] Metadata written: /sources/5etools/monsters/vampire.meta.json
[Research Agent] Research document: vampire-research.md
[Research Agent] Done! (2.3s)
```

### Cached Case

**When Cache Exists and `--force-refetch` Not Used**:

**Reads Two Files**:
1. `/sources/5etools/{category}/{entity-name}.json`
2. `/sources/5etools/{category}/{entity-name}.meta.json`

**Validates**:
- Recalculates SHA256 hash, compares to stored hash
- If mismatch → warn user of corruption, offer to re-fetch
- Validates JSON against current Zod schema
- If schema version mismatch → warn user, optionally re-fetch

**Produces**:
- Research document (same as success case)

**Console Output**:
```
[Research Agent] Searching for "vampire"...
[Research Agent] Found in cache: /sources/5etools/monsters/vampire.json
[Research Agent] Hash validation: OK
[Research Agent] Schema version: 1.0.0 (current: 1.0.0)
[Research Agent] Using cached data (fetched 2025-11-15)
[Research Agent] Research document: vampire-research.md
[Research Agent] Done! (0.1s)
```

---

## Error Cases

### Entity Not Found

**Trigger**: Entity doesn't exist in 5e.tools or GitHub mirrors

**Output**:
```
[Research Agent] ERROR: No data found for "nonexistent-monster" in any category
[Research Agent] Searched categories: monsters, spells, items, classes, races, backgrounds, feats
[Research Agent] Suggestions:
  - Check spelling (search is case-insensitive)
  - Try a different name (e.g., "vampire spawn" instead of "vampirespawn")
  - Use --category flag if entity is in non-standard category
```

**Exit Code**: 1 (failure)

**Files Created**: None

---

### Network Unavailable and No Cache

**Trigger**: Network offline, cache doesn't exist, no HAR file available

**Output**:
```
[Research Agent] ERROR: Cannot fetch data - network unavailable and no local cache found
[Research Agent] Entity: vampire
[Research Agent] Attempted: GitHub fetch, Playwright scrape
[Research Agent] Solution: Connect to network and retry, or manually place JSON in /sources/5etools/monsters/vampire.json
```

**Exit Code**: 2 (network error)

**Files Created**: None

---

### Cache Corruption Detected

**Trigger**: Cached JSON exists but hash mismatch or invalid schema

**Output**:
```
[Research Agent] WARNING: Cache corruption detected for "vampire"
[Research Agent] Stored hash: abc123...
[Research Agent] Calculated hash: def456...
[Research Agent] Possible causes: manual edit, incomplete write, disk corruption
[Research Agent] Action: Deleting corrupt cache and re-fetching...
[Research Agent] Fetching from GitHub...
[Research Agent] Re-cached successfully
```

**Exit Code**: 0 (auto-recovery successful)

**Files Created**: Fresh cache files (old corrupt files deleted)

---

### Schema Version Mismatch

**Trigger**: Cached entity has old schema version (MAJOR or MINOR difference)

**Output**:
```
[Research Agent] WARNING: Schema version mismatch for "vampire"
[Research Agent] Cached version: 1.0.0
[Research Agent] Current version: 2.0.0 (MAJOR change)
[Research Agent] Action: Re-fetch required to use updated schema
[Research Agent] Fetching from GitHub...
[Research Agent] Re-cached with schema v2.0.0
```

**Exit Code**: 0 (auto-recovery successful)

**Files Created**: Updated cache files with new schema

---

### File Lock Timeout

**Trigger**: Another agent holds lock on same entity for >60 seconds

**Output**:
```
[Research Agent] ERROR: Lock timeout for "vampire"
[Research Agent] Lock file: /sources/5etools/monsters/vampire.json.lock
[Research Agent] Lock held by: /dnd.research (PID 1234)
[Research Agent] Lock age: 65 seconds
[Research Agent] Possible causes: hung process, network delay during scrape
[Research Agent] Solution: Kill process 1234 or wait for stale lock expiration (10s)
```

**Exit Code**: 3 (lock timeout)

**Files Created**: None

---

### Multiple Matches Found

**Trigger**: Entity name exists in multiple categories and no `--category` specified

**Output**:
```
[Research Agent] WARNING: Multiple matches found for "fighter"
[Research Agent] Found in:
  1. /sources/5etools/classes/fighter.json (Character class)
  2. /sources/5etools/backgrounds/fighter.json (Background)
[Research Agent] Specify category with --category flag:
  /dnd.research fighter --category classes
  /dnd.research fighter --category backgrounds
```

**Exit Code**: 4 (ambiguous input)

**Files Created**: None

---

## Preconditions

- `/sources/5etools/` directory exists (agent creates if missing)
- Node.js packages installed: `proper-lockfile`, `zod`, `playwright` (if scraping)
- GitHub reachable OR 5e.tools reachable OR cache exists (one of three)

---

## Postconditions

### Success
- Entity JSON exists in `/sources/5etools/{category}/`
- Metadata JSON exists with valid hash and timestamp
- Research markdown exists in specified output location
- Hash validation passes on cached entity
- Schema validation passes on cached entity

### Failure
- No files created (or partial files cleaned up)
- Clear error message explains failure and remediation
- Non-zero exit code for scripting/automation

---

## Performance Guarantees

- **Cached Read**: <100ms (read + validate + write research.md)
- **GitHub Fetch**: <5s (network + parse + validate + write)
- **Playwright Scrape**: <30s (browser + page load + extract + write)
- **Lock Acquisition**: <60s (max, with exponential backoff retries)

---

## Dependencies

### External Services
- **GitHub** (primary): `github.com/ariestae/5etools` or `github.com/TheGiddyLimit/homebrew`
- **5e.tools** (fallback): `5e.tools` web scraping via Playwright

### Internal Files
- Zod schemas: `/src/schemas/{monster,spell,item}-schema.ts` (to be created)
- Lock utility: `proper-lockfile` library
- Hash utility: Node.js `crypto` module (SHA256)

### File System
- Write access to `/sources/5etools/` directory
- Read access to existing cache files (if present)
- Temporary lock files in same directory as cached entities

---

## Idempotency

**Guaranteed**: Running `/dnd.research vampire` multiple times produces identical output

**Conditions for Idempotency**:
- Cache exists and is valid (hash + schema checks pass)
- `--force-refetch` flag not used
- Upstream source (GitHub/5e.tools) data unchanged

**Non-Idempotent Scenarios**:
- `--force-refetch` flag used → always fetches fresh data
- Cache corrupted → triggers re-fetch
- Upstream source changed → hash mismatch triggers re-fetch

---

## Security

### Input Sanitization
- `entity-name` validated against path traversal patterns (`../`, absolute paths blocked)
- Only alphanumeric + hyphens allowed in entity names
- URLs validated against allowlist: `github.com`, `5e.tools`

### File System Safety
- All writes to `/sources/5etools/` only (no writes outside project)
- Temporary lock files auto-cleaned on process exit
- No shell command execution with user input (Playwright API only)

### Content Validation
- JSON schema validation prevents code injection via crafted JSON
- Hash verification prevents MITM attacks (if SHA256 pre-verified)

---

## Observable Behavior

### Logs
All operations logged to console with `[Research Agent]` prefix:
- Cache hit/miss
- Fetch source (GitHub vs scrape)
- Validation results (hash, schema)
- Performance timing (fetch duration)

### File Creation
- Cache files created atomically (write to temp, then rename)
- Metadata written only after entity JSON successfully written
- Research markdown written last (indicates full success)

### Lock Files
- `.lock` suffix files created during cache writes
- Auto-removed on successful completion or timeout
- Visible in file system (not hidden) for debugging

---

## Testing Strategy

### Unit Tests (Vitest + memfs)
- Cache hit: read valid cache, skip fetch
- Cache miss: fetch from mock GitHub, write cache
- Hash mismatch: detect corruption, trigger re-fetch
- Schema mismatch: detect version drift, trigger re-fetch
- Lock conflict: simulate concurrent writes, verify retry logic

### Integration Tests (Playwright Test)
- Live GitHub fetch: real network request, validate response
- Live 5e.tools scrape: real browser automation, HAR caching
- Multi-agent scenario: launch 3 agents for same entity, verify one writes, others wait

### Contract Tests
- Verify all output files match schemas in data-model.md
- Verify error cases produce expected exit codes and messages
- Verify idempotency (run twice, compare outputs)

---

## Example Usage

### Basic Research
```bash
/dnd.research vampire
# Output: vampire-research.md, cache created
```

### Specify Category
```bash
/dnd.research fighter --category classes
# Avoids ambiguity with "fighter" background
```

### Force Re-fetch
```bash
/dnd.research vampire --force-refetch
# Ignores cache, fetches fresh data
```

### Pipeline Usage
```bash
# Step 1: Research
/dnd.research vampire

# Step 2: Generate stat block (reads cache)
/dnd.monster vampire-lord

# Step 3: Apply flavor (reads cache + setting)
/dnd.flavor vampire-lord.md --setting gothic-horror.md
```

---

## Compatibility

- **Node.js**: 18.x or later (native fetch API)
- **Windows**: Full support (PowerShell, NTFS file locking)
- **Claude Code**: Requires SDK v1.0.0+ (slash command support)
- **Git**: Cache files committed to version control (deterministic history)

---

## Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-11-19 | Initial contract definition |
