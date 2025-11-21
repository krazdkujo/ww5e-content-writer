# Research: Interactive NPC Creation Command

**Date**: 2025-11-20
**Feature**: 003-npc-slash-command
**Purpose**: Document technical decisions and best practices for implementing the `/dnd-npc` slash command

## Research Questions

### 1. Existing Command Architecture

**Question**: How do existing slash commands (dnd-flavor, dnd-research) structure their implementations?

**Findings**:
- Slash commands are markdown files in `.claude/commands/` with YAML frontmatter + TypeScript code block
- Frontmatter specifies: `description`, `allowed-tools`, `argument-hint`
- Implementation uses ES module imports with `.js` extensions (required for Node.js ES modules)
- Commands parse arguments from `process.argv.slice(2)`
- Structured logging with command-specific prefix (e.g., `[NPC Generator]`)
- Exit codes signal success (0) or specific error conditions (1-99)

**Decision**: Follow existing slash command pattern with YAML frontmatter and TypeScript implementation block

**Rationale**: Maintains consistency with project conventions, leverages Claude Code's slash command system, reuses proven patterns

**Alternatives Considered**:
- Separate standalone script: Rejected because it wouldn't integrate with Claude Code slash command discovery
- Python script: Rejected because project uses TypeScript/Node.js ecosystem

### 2. Interactive Prompting in Node.js

**Question**: What's the best approach for interactive CLI prompts in Node.js?

**Findings**:
- Node.js `readline` module provides built-in Promise-based prompting via `readline/promises`
- Alternatives like `inquirer` add dependencies; project prefers minimal deps
- Existing commands don't use interactive prompts (they're fire-and-forget)
- `readline.createInterface()` with stdin/stdout handles basic question/answer flow
- Must handle proper cleanup (`.close()`) to prevent hanging processes

**Decision**: Use Node.js `readline/promises` module for interactive prompts

**Rationale**:
- Zero new dependencies (built-in Node.js module)
- Sufficient for yes/no and short-answer prompts
- Cross-platform compatible

**Alternatives Considered**:
- `inquirer`: Rejected due to additional dependency and overkill for simple prompts
- `prompts`: Rejected for same reason
- Manual `process.stdin.on('data')`: Rejected due to complexity and error-prone handling

### 3. Argument Parsing Strategy

**Question**: How should we parse command-line arguments for quick mode vs interactive mode detection?

**Findings**:
- Existing commands use manual parsing: `args.find(a => !a.startsWith('--'))` for positionals
- `args.indexOf('--flag')` followed by `args[index + 1]` for options
- No command-line parsing library currently used in project
- Simple flag detection via `args.includes('--quick')`

**Decision**: Use manual argument parsing matching existing pattern

**Rationale**: Maintains consistency with existing commands, avoids new dependencies, sufficient for ~10 flags

**Alternatives Considered**:
- `commander` or `yargs`: Rejected due to unnecessary dependency for simple use case
- Custom argument parser module: Rejected as over-engineering

### 4. Slug Collision Detection

**Question**: How should we detect existing slug directories and generate unique disambiguated slugs?

**Findings**:
- Slugification already handled by `EnemyGeneratorAgent` (converts "Goblin Shaman" → "goblin-shaman")
- Need to check filesystem for existing `sources/enemies/{slug}/` directories
- Node.js `fs.existsSync()` provides synchronous directory existence check
- Disambiguation pattern: append `-2`, `-3`, etc. until unique slug found
- Must be deterministic (same inputs always produce same slug given same filesystem state)

**Decision**: Implement synchronous slug uniqueness check with numeric suffix increment

**Rationale**:
- Simple algorithm: check `slug`, then `slug-2`, `slug-3` until finding non-existent directory
- Synchronous check acceptable (not performance-critical, happens once per generation)
- Deterministic behavior ensures reproducibility

**Alternatives Considered**:
- UUID/random suffix: Rejected because it's non-deterministic and produces ugly slugs
- Timestamp suffix: Rejected because it's time-dependent (not deterministic)
- Prompt user for disambiguation: Rejected as poor UX (adds friction)

### 5. Input Validation Strategy

**Question**: Where and how should we validate user inputs (party level, CR, size, etc.)?

**Findings**:
- Existing `EnemyGeneratorAgent` doesn't validate inputs (assumes valid data)
- Validation should happen at command boundary before passing to agent
- FR-015 specifies ranges: party level (1-20), party size (1-8), CR (0-30)
- FR-016 requires rejection of conflicting inputs (party data + direct CR)

**Decision**: Validate all inputs at command entry point before agent invocation

**Rationale**:
- Fail fast with clear error messages
- Prevents invalid data from reaching deterministic generator
- Centralizes validation logic in command layer

**Alternatives Considered**:
- Validation inside `EnemyGeneratorAgent`: Rejected because agent should assume valid inputs (single responsibility)
- Schema validation (Zod): Rejected as overkill for simple range checks

### 6. Error Handling and User Feedback

**Question**: How should we handle errors and provide feedback for common failure modes?

**Findings**:
- Existing commands use structured error logging: `console.error('[Command] ERROR: message')`
- Exit codes communicate failure: `process.exit(1)` for user errors, `process.exit(99)` for unexpected
- User-facing errors should be actionable (explain what went wrong + how to fix)
- Technical stack traces reserved for unexpected errors

**Decision**: Structured error handling with exit codes and actionable messages

**Rationale**: Follows existing command conventions, provides clear feedback for troubleshooting

**Error Handling Matrix**:

| Scenario | Exit Code | Message Format | Action |
|----------|-----------|----------------|--------|
| Missing required input | 1 | `[NPC Generator] ERROR: {input} required` | Show usage |
| Invalid input range | 1 | `[NPC Generator] ERROR: {input} must be {range}` | Show valid range |
| Conflicting inputs | 1 | `[NPC Generator] ERROR: Cannot provide both {X} and {Y}` | Explain conflict |
| File system error | 2 | `[NPC Generator] ERROR: Cannot create directory: {reason}` | Check permissions |
| Generation failure | 3 | `[NPC Generator] ERROR: Generation failed: {reason}` | Show details |
| Unexpected error | 99 | `[NPC Generator] UNEXPECTED ERROR: {message}` + stack trace | Report bug |

### 7. Performance Considerations

**Question**: How can we ensure <30 second generation time (SC-001)?

**Findings**:
- Existing `EnemyGeneratorAgent` completes in ~100-500ms (tested in integration tests)
- Interactive prompts add negligible latency (<100ms per question)
- File I/O (write markdown, metadata) takes ~10-50ms with atomic writes
- Main bottleneck is user typing (not code execution)

**Decision**: No performance optimizations needed; existing agent meets requirement

**Rationale**: SC-001's 30-second target is easily met by current architecture (typical execution ~1-2 seconds)

**Monitoring**: Track generation time in metadata output for regression detection

## Technical Decisions Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Command structure | YAML + TypeScript in markdown | Matches existing slash command pattern |
| Interactive prompts | Node.js `readline/promises` | Zero dependencies, sufficient functionality |
| Argument parsing | Manual parsing | Matches existing commands, simple |
| Slug collision | Numeric suffix increment | Deterministic, user-friendly |
| Input validation | Command-layer validation | Fail fast, clear errors |
| Error handling | Structured logging + exit codes | Consistent with existing commands |
| Performance | No optimization needed | Existing agent already fast enough |

## Dependencies

### Existing (No Changes Required)
- `EnemyGeneratorAgent` (src/agents/enemyGenerator.ts)
- `versionHistory.ts` (for `saveEnemy` function with automatic versioning)
- `fileStorage.ts` (for atomic writes, though likely encapsulated by `versionHistory`)
- `markdownFormatter.ts` (for stat block formatting, invoked by agent)

### New (Built-in Node.js Modules)
- `readline/promises` for interactive prompts
- `fs/promises` for directory existence checks (slug disambiguation)
- `path` for cross-platform path handling

### Not Adding
- No external npm dependencies required for this feature

## Implementation Patterns

### Pattern 1: Interactive vs Quick Mode Detection

```typescript
const args = process.argv.slice(2);
const isQuick = args.includes('--quick');

function getArg(flag: string): string | null {
  const index = args.indexOf(flag);
  return index !== -1 ? args[index + 1] : null;
}

// Quick mode: parse all args upfront
// Interactive mode: prompt for missing values
```

### Pattern 2: Slug Disambiguation

```typescript
import { existsSync } from 'fs';
import { join } from 'path';

function findUniqueSlug(baseSlug: string): string {
  let slug = baseSlug;
  let suffix = 2;

  while (existsSync(join('sources/enemies', slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}
```

### Pattern 3: Input Validation

```typescript
function validatePartyLevel(level: string): number {
  const num = parseInt(level);
  if (isNaN(num) || num < 1 || num > 20) {
    console.error('[NPC Generator] ERROR: Party level must be between 1 and 20');
    process.exit(1);
  }
  return num;
}
```

### Pattern 4: Prompt Helper

```typescript
import { createInterface } from 'readline/promises';

async function promptUser(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}
```

## Testing Strategy

### Unit Tests (Not Required)
- Command is primarily integration/orchestration (delegates to tested services)
- Validation logic simple enough to test via integration

### Integration Tests (Required)
- Test quick mode with party profile
- Test quick mode with direct CR
- Test interactive mode (mocking stdin)
- Test slug disambiguation
- Test validation errors
- Test file output structure

**Test Location**: `tests/integration/dnd-npcCommand.test.ts`

## Open Questions

None - all technical unknowns resolved through research.

## References

- Existing slash command examples: `.claude/commands/dnd-flavor.md`, `.claude/commands/dnd-research.md`
- `EnemyGeneratorAgent` implementation: `src/agents/enemyGenerator.ts`
- Node.js readline documentation: https://nodejs.org/api/readline.html#promises-api
