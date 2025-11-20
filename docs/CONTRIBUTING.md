# Contributing Guide: WW5E Content Writer

Welcome! This guide explains how to extend and contribute to the deterministic D&D content generation system.

---

## Table of Contents

1. [Development Setup](#development-setup)
2. [Project Architecture](#project-architecture)
3. [Adding New Entity Types](#adding-new-entity-types)
4. [Extending Agents](#extending-agents)
5. [Adding Templates](#adding-templates)
6. [Writing Tests](#writing-tests)
7. [Code Style Guidelines](#code-style-guidelines)
8. [Pull Request Process](#pull-request-process)

---

## Development Setup

### Prerequisites

- Node.js 18.x or later
- Git
- Windows (PowerShell) or Unix-like system
- Text editor with TypeScript support (VS Code recommended)

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd ww5e

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Verify installation
npm run type-check
npm test
```

### Development Workflow

```bash
# Make changes to src/ files

# Check types
npm run type-check

# Run tests (if available)
npm test

# Test manually with slash commands
/dnd.research vampire
```

---

## Project Architecture

### Key Components

```
src/
├── schemas/          # Zod schemas for entity validation
├── fetch/            # Data fetchers (GitHub, Playwright)
├── cache/            # Cache read/write with locking
├── flavor/           # Tone application and validation
├── validation/       # Quality gate validators
└── utils/            # Shared utilities
```

### Data Flow

```
User Input → Research Agent → Cache → Flavor Agent → Validation → Output
                ↓                         ↓
          GitHub/Scrape              Setting Document
```

### Agent Pattern

Agents follow strict contracts:
- **Input:** Command arguments, file dependencies
- **Output:** Specific file paths, validated data
- **Errors:** Actionable error messages with exit codes
- **Logging:** Prefixed console logs (e.g., `[Research Agent]`)
- **Determinism:** Identical inputs → identical outputs

---

## Adding New Entity Types

To support a new entity type (e.g., "backgrounds"):

### 1. Create Zod Schema

Create `src/schemas/background-schema.ts`:

```typescript
import { z } from 'zod';
import { Base5eEntitySchema } from './base-entity-schema.js';

/**
 * Background schema extending Base5eEntity
 * Per data-model.md entity structure
 */
export const BackgroundSchema = Base5eEntitySchema.extend({
  // Add background-specific fields
  skillProficiencies: z.array(z.string()).optional(),
  toolProficiencies: z.array(z.string()).optional(),
  languages: z.number().optional(),
  equipment: z.array(z.string()).optional(),
  feature: z.object({
    name: z.string(),
    entries: z.array(z.string()),
  }).optional(),
});

export type Background = z.infer<typeof BackgroundSchema>;
```

### 2. Update Fetch Orchestrator

Add category to `src/fetch/fetch-orchestrator.ts`:

```typescript
const CATEGORIES = [
  'monsters',
  'spells',
  'items',
  'classes',
  'races',
  'backgrounds', // Add here
  'feats',
];
```

### 3. Update GitHub Fetcher

Add category mapping in `src/fetch/github-fetcher.ts`:

```typescript
const CATEGORY_FILES: Record<string, string> = {
  monsters: 'bestiary/bestiary-mm.json',
  spells: 'spells/spells-phb.json',
  items: 'items/items-base.json',
  classes: 'class/class-index.json',
  races: 'races/races.json',
  backgrounds: 'backgrounds.json', // Add here
  feats: 'feats.json',
};
```

And update entity extraction:

```typescript
let entities: any[] = [];
if (json.monster) entities = json.monster;
else if (json.spell) entities = json.spell;
else if (json.item) entities = json.item;
else if (json.background) entities = json.background; // Add here
// ... etc
```

### 4. Update Cache Writer

Add schema validation in `src/cache/cache-writer.ts`:

```typescript
import { BackgroundSchema } from '../schemas/background-schema.js';

// In validateEntitySchema function:
case 'backgrounds':
  BackgroundSchema.parse(data);
  break;
```

### 5. Create Content Template

Create `.specify/templates/background-template.md`:

```markdown
# {Background Name}

**Source**: {citation}
**Setting**: {setting-document-path}

## Description

{Flavor description}

## Skill Proficiencies

{List of skills}

## Equipment

{Starting equipment}

## Feature: {Feature Name}

{Feature description with flavor}
```

### 6. Test New Entity Type

```bash
/dnd.research acolyte --category backgrounds
```

---

## Extending Agents

### Adding a New Agent Command

To create a new agent (e.g., `/dnd.monster` for generating stat blocks):

### 1. Define Agent Contract

Create `specs/001-deterministic-agents/contracts/monster-agent.md`:

```markdown
# Monster Generation Agent Contract

## Input
- Entity name (from research)
- Optional CR adjustment
- Optional template customization

## Output
- `{entity}-stat-block.md` with complete stat block

## Validation
- Must cite cached source
- All mechanics must match or explicitly modify source
- CR must be recalculated if stats modified

## Error Cases
- Source not cached: Direct user to /dnd.research
- Invalid CR: Reject with CR calculation rules
```

### 2. Create Command File

Create `.claude/commands/dnd-monster.md`:

```markdown
---
description: "Generate monster stat blocks from cached 5e.tools data"
allowed-tools: ["Read", "Write", "Bash", "Glob"]
argument-hint: "<entity-name> [--cr <number>] [--output <path>]"
---

# D&D Monster Generation Agent

[Implementation details following research/flavor agent patterns]
```

### 3. Implement Core Logic

Create `src/monster/monster-generator.ts`:

```typescript
/**
 * Generate monster stat block from cached data
 */
export async function generateMonsterStatBlock(
  entityName: string,
  category: string,
  options: {
    cr?: number;
    outputPath?: string;
  } = {}
): Promise<string> {
  // 1. Read cached entity
  // 2. Extract stats
  // 3. Apply CR adjustments if needed
  // 4. Format using template
  // 5. Write output
  // 6. Return output path
}
```

### 4. Add Tests

Create `tests/unit/monster-generator.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { generateMonsterStatBlock } from '../../src/monster/monster-generator.js';

describe('Monster Generator', () => {
  it('should generate stat block from cached entity', async () => {
    // Test implementation
  });
});
```

---

## Adding Templates

Templates define output structure. Located in `.specify/templates/`.

### Template Structure

```markdown
# {Entity Name}

**Source**: {citation-path}
**Date**: {YYYY-MM-DD}

## Section 1

{Content with placeholders}

## Section 2

{More content}
```

### Template Variables

Use curly braces for placeholders:
- `{entity.name}` - Entity property access
- `{YYYY-MM-DD}` - Date formatting
- `{citation}` - Source citation

### Example: Spell Template

```markdown
# {spell.name}

**Source**: /sources/5etools/spells/{entity-name}.json
**Level**: {spell.level} {spell.school}
**Casting Time**: {spell.time}
**Range**: {spell.range}

## Description

{spell.entries}

## Higher Levels

{spell.entriesHigherLevel}
```

---

## Writing Tests

### Test Structure

```typescript
import { describe, it, expect, beforeEach } from 'vitest';

describe('Feature Name', () => {
  beforeEach(() => {
    // Setup
  });

  it('should handle normal case', () => {
    // Test
    expect(result).toBe(expected);
  });

  it('should handle error case', () => {
    // Test error handling
    expect(() => dangerousOperation()).toThrow();
  });
});
```

### Testing with memfs

For file system tests:

```typescript
import { vol } from 'memfs';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('Cache Operations', () => {
  beforeEach(() => {
    vol.reset();
    vol.fromJSON({
      '/sources/5etools/monsters/vampire.json': '{"name":"Vampire"}',
    });
  });

  afterEach(() => {
    vol.reset();
  });

  it('should read from cache', async () => {
    // Test with memfs
  });
});
```

### Running Tests

```bash
# All tests
npm test

# Specific file
npm test cache-reader.test.ts

# With coverage
npm run test:coverage

# Watch mode
npm test -- --watch
```

---

## Code Style Guidelines

### TypeScript Conventions

- Use explicit types for function parameters and returns
- Prefer `interface` for object shapes, `type` for unions
- Use `const` for immutable values
- Enable strict mode in tsconfig.json

### Naming Conventions

- Files: kebab-case (`cache-reader.ts`)
- Functions: camelCase (`fetchFromGitHub`)
- Classes: PascalCase (`CacheReader`)
- Constants: UPPER_SNAKE_CASE (`BASE_URL`)
- Types: PascalCase (`SourceMetadata`)

### JSDoc Comments

All exported functions must have JSDoc:

```typescript
/**
 * Brief description of what function does
 * Per contracts/research-agent.md: Context or requirements
 *
 * @param paramName - Description of parameter
 * @returns Description of return value
 * @throws Error description if applicable
 */
export function myFunction(paramName: string): ReturnType {
  // Implementation
}
```

### Error Handling

- Throw descriptive errors with actionable messages
- Include context: what failed, why, how to fix
- Use Error classes, not strings

```typescript
if (!entityExists) {
  throw new Error(
    `Entity "${entityName}" not found in ${category}. ` +
    `Check spelling or use --category flag to specify category.`
  );
}
```

### Logging

- Use console.log with agent prefix
- Include timing for operations >1s
- Log errors to stderr

```typescript
console.log(`[Research Agent] Fetching ${entityName}...`);
const startTime = performance.now();
// ... operation
const elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
console.log(`[Research Agent] Done! (${elapsed}s)`);
```

### Determinism Requirements

- No timestamps in output filenames (metadata only)
- No random values or UUIDs
- Sort arrays before iterating
- Use hash-based cache keys

```typescript
// Good: Deterministic filename
const filename = `${entityName}-research.md`;

// Bad: Non-deterministic filename
const filename = `${entityName}-${Date.now()}.md`;
```

---

## Pull Request Process

### Before Submitting

1. Run type check: `npm run type-check`
2. Run tests (if available): `npm test`
3. Test manually with slash commands
4. Update documentation if adding features
5. Add entry to CHANGELOG.md (if exists)

### PR Checklist

- [ ] Code follows style guidelines
- [ ] JSDoc comments added for public functions
- [ ] Tests added for new functionality
- [ ] Existing tests pass
- [ ] Type check passes
- [ ] Documentation updated
- [ ] No breaking changes (or documented in PR)

### PR Description Template

```markdown
## Summary
Brief description of changes

## Motivation
Why is this change needed?

## Changes
- Added X
- Modified Y
- Fixed Z

## Testing
How to test this change manually:
1. Run /dnd.research vampire
2. Verify output...

## Breaking Changes
None / List breaking changes
```

### Review Process

1. Submit PR with clear description
2. Automated checks run (type check, tests)
3. Code review by maintainer
4. Address feedback
5. Approval and merge

---

## Constitution Principles

All contributions must adhere to constitution principles:

### I. Source Truth Authority
- All content cites local cached sources
- No content generated from AI memory
- All citations must resolve

### II. Deterministic Subagent Orchestration
- Clear input/output contracts
- Explicit error cases
- Idempotent operations

### III. Hook-Enforced Quality Gates
- Pre-commit hooks validate content
- Citations must resolve
- Mechanics must be correct

### IV. Template-Driven Content Structure
- Use templates for all output
- Consistent formatting
- Required sections included

### V. Single-Responsibility Agents
- Each command does one thing
- Clear boundaries between agents
- Composable pipeline

**Details:** See [.specify/memory/constitution.md](../.specify/memory/constitution.md)

---

## Common Contribution Scenarios

### Scenario 1: Add Support for New 5e.tools Category

1. Create schema in `src/schemas/`
2. Update fetch orchestrator categories
3. Update GitHub fetcher mapping
4. Update cache writer validation
5. Create content template
6. Add tests
7. Update documentation

### Scenario 2: Improve Flavor Generation

1. Review `src/flavor/tone-applicator.ts`
2. Add new tone detection patterns
3. Update setting template with examples
4. Test with different settings
5. Submit PR with before/after examples

### Scenario 3: Add Validation Rule

1. Create validator in `src/validation/`
2. Add to `/dnd.validate` command
3. Add to pre-commit hook
4. Add tests for pass/fail cases
5. Document in TROUBLESHOOTING.md

---

## Questions?

- Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues
- Review [ARCHITECTURE.md](../ARCHITECTURE.md) for system design
- See [specs/001-deterministic-agents/](../specs/001-deterministic-agents/) for contracts
- Open GitHub issue for questions or proposals

---

**Thank you for contributing to WW5E Content Writer!**
