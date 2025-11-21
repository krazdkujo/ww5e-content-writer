# Quickstart: `/dnd-npc` Command

**Feature**: Interactive NPC Creation Command
**Audience**: Developers implementing the feature
**Prerequisites**: Familiarity with TypeScript, Node.js, and existing `EnemyGeneratorAgent`

## Overview

The `/dnd-npc` command is a Claude Code slash command that generates D&D 5E NPCs through an interactive or quick-mode workflow. It orchestrates existing services (`EnemyGeneratorAgent`, `versionHistory`, etc.) without introducing new business logic.

**Key Architectural Principle**: Thin orchestration layer over existing deterministic generation pipeline.

## 5-Minute Implementation Guide

### 1. Create Command File

**Location**: `.claude/commands/dnd-npc.md`

**Structure**:
```markdown
---
description: "Generate D&D 5E NPCs deterministically using interactive workflow"
allowed-tools: ["Read", "Write", "Bash"]
argument-hint: "[--quick] [--party-size <n>] [--party-level <n>] [--cr <n>] [--name <name>]"
---

# NPC Generator Command

[... documentation ...]

## Implementation

```typescript
import { EnemyGeneratorAgent } from './src/agents/enemyGenerator.js';
import { createInterface } from 'readline/promises';
import { existsSync } from 'fs';
import { join } from 'path';

// [Implementation code here]
```
```

### 2. Implement Core Logic

**Parse Arguments**:
```typescript
const args = process.argv.slice(2);
const isQuick = args.includes('--quick');

function getArg(flag: string): string | null {
  const index = args.indexOf(flag);
  return index !== -1 ? args[index + 1] : null;
}
```

**Validate Inputs** (FR-015, FR-016):
```typescript
const partyLevel = getArg('--party-level');
const targetCR = getArg('--cr');

if (partyLevel && targetCR) {
  console.error('[NPC Generator] ERROR: Cannot provide both party info and direct CR');
  process.exit(1);
}

if (isQuick && !partyLevel && !targetCR) {
  console.error('[NPC Generator] ERROR: --quick requires either --party-level or --cr');
  process.exit(1);
}
```

**Slug Disambiguation** (FR-017):
```typescript
function findUniqueSlug(baseName: string): string {
  const baseSlug = baseName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  let slug = baseSlug;
  let suffix = 2;

  while (existsSync(join('sources/enemies', slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
}
```

**Interactive Prompting** (FR-013):
```typescript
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

**Invoke Agent** (FR-012):
```typescript
const agent = new EnemyGeneratorAgent();
const input: GenerateEnemyInput = {
  [targetCR ? 'targetCR' : 'partyProfile']: /* ... */,
  template: /* ... optional customizations ... */
};

const result = await agent.generate(input);
```

**Display Output** (FR-009):
```typescript
console.log('\\n' + '='.repeat(60));
console.log('NPC GENERATION COMPLETE');
console.log('='.repeat(60));
console.log(`\\nName: ${result.statBlock.name}`);
console.log(`CR: ${result.challengeRating.finalCR}`);
// ... more output ...
```

### 3. Add Tests

**Location**: `tests/integration/dnd-npcCommand.test.ts`

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';

describe('/dnd-npc command', () => {
  it('should generate NPC with party profile', () => {
    const output = execSync(
      'npx tsx .claude/commands/dnd-npc.md --quick --party-level 5 --party-size 4',
      { encoding: 'utf-8' }
    );

    expect(output).toContain('NPC GENERATION COMPLETE');
    expect(output).toMatch(/CR: \d+/);
  });

  it('should generate NPC with direct CR', () => {
    const output = execSync(
      'npx tsx .claude/commands/dnd-npc.md --quick --cr 3',
      { encoding: 'utf-8' }
    );

    expect(output).toContain('NPC GENERATION COMPLETE');
    expect(output).toContain('CR: 3');
  });
});
```

## Implementation Checklist

### Phase 1: Argument Parsing
- [ ] Parse `--quick`, `--party-level`, `--party-size`, `--difficulty`, `--cr`, `--name`, `--type`, `--size`, `--alignment`, `--setting`
- [ ] Implement `getArg()` helper for option extraction
- [ ] Detect conflicting inputs (party data + CR)

### Phase 2: Validation
- [ ] Validate party level range (1-20)
- [ ] Validate party size range (1-8)
- [ ] Validate CR range (0-30)
- [ ] Validate difficulty enum
- [ ] Validate quick mode has sufficient data
- [ ] Exit with code 1 and clear error messages on validation failure

### Phase 3: Interactive Mode
- [ ] Detect missing required data (no --party-level, no --cr)
- [ ] Implement `promptUser()` helper using `readline/promises`
- [ ] Ask for generation mode (party vs direct CR)
- [ ] Branch prompts based on mode choice
- [ ] Apply defaults for optional fields (party size=4, difficulty=medium, etc.)

### Phase 4: Slug Disambiguation
- [ ] Convert NPC name to slug (lowercase, spaces to hyphens)
- [ ] Check if `sources/enemies/{slug}/` exists
- [ ] If exists, try `{slug}-2`, `{slug}-3`, etc. until unique
- [ ] Use final unique slug for file operations

### Phase 5: Agent Integration
- [ ] Build `GenerateEnemyInput` from validated data
- [ ] Instantiate `EnemyGeneratorAgent`
- [ ] Call `agent.generate(input)`
- [ ] Handle errors gracefully (exit code 3)

### Phase 6: Output Display
- [ ] Format and display NPC stats (name, type, CR, HP, AC, size, alignment)
- [ ] Display file paths (stat block, metadata, latest)
- [ ] Display metadata (version, generation time, warnings)
- [ ] Display CR breakdown (target, final, defensive, offensive, variance)
- [ ] Display balance warnings if variance > 0.5
- [ ] Display quick action commands

### Phase 7: Testing
- [ ] Write integration test for quick mode + party profile
- [ ] Write integration test for quick mode + direct CR
- [ ] Write integration test for interactive mode (mock stdin)
- [ ] Write integration test for slug disambiguation
- [ ] Write integration test for validation errors
- [ ] Verify file output structure

## Common Pitfalls

### 1. ES Module Import Paths
**Problem**: `import { Foo } from './bar'` fails
**Solution**: Always use `.js` extension: `import { Foo } from './bar.js'`

### 2. Readline Hanging
**Problem**: Process doesn't exit after prompts
**Solution**: Always call `rl.close()` after each prompt

### 3. Slug Collision Race Condition
**Problem**: Two simultaneous `/dnd-npc` commands with same name
**Solution**: Accept race (both create separate NPCs with -2, -3 suffixes)

### 4. Interactive Mode in Quick Mode
**Problem**: `--quick` but missing required data causes prompts
**Solution**: Error early with clear message before attempting prompts

### 5. Validation Order
**Problem**: Agent invoked before input validation
**Solution**: Validate ALL inputs before agent instantiation

## Debugging Tips

### Enable Verbose Logging
Add `--verbose` flag handling:
```typescript
const isVerbose = args.includes('--verbose');
function log(message: string) {
  if (isVerbose) console.log(`[DEBUG] ${message}`);
}
```

### Test Slug Disambiguation
```bash
# Create test directory
mkdir -p sources/enemies/goblin-shaman

# Run command (should create goblin-shaman-2)
/dnd-npc --quick --cr 3 --name "Goblin Shaman"

# Verify new directory
ls sources/enemies/
```

### Mock Interactive Mode
```typescript
// In tests, mock stdin
import { Readable } from 'stream';

const mockStdin = new Readable();
mockStdin.push('5\n');  // Party level
mockStdin.push('4\n');  // Party size
mockStdin.push('medium\n'); // Difficulty
mockStdin.push(null);   // EOF

process.stdin = mockStdin as any;
```

## Performance Profiling

**Expected Timings**:
- Argument parsing: < 1ms
- Validation: < 5ms
- Slug disambiguation: < 10ms (filesystem check)
- Agent generation: 100-500ms (existing agent)
- File I/O: 10-50ms (atomic writes)
- **Total**: ~150-600ms (well under 30s target)

**Bottleneck**: User typing in interactive mode (not code execution)

## Next Steps

After implementing:
1. Run integration tests: `npm test tests/integration/dnd-npcCommand.test.ts`
2. Manual test interactive mode: `/dnd-npc` (no args)
3. Manual test quick mode: `/dnd-npc --quick --cr 5 --name "Test NPC"`
4. Verify file output structure in `sources/enemies/`
5. Check balance warnings in generated markdown files

## Reference Implementation

See existing slash commands for patterns:
- Argument parsing: `.claude/commands/dnd-flavor.md` (lines 88-103)
- Error handling: `.claude/commands/dnd-research.md` (lines 127-130)
- File operations: `src/utils/fileStorage.ts`
- Agent invocation: `examples/generate-enemy.ts`

## Support

**Questions?** Check:
- [spec.md](./spec.md) - Requirements and acceptance criteria
- [data-model.md](./data-model.md) - Data structures and transformations
- [contracts/dnd-npc-command-interface.md](./contracts/dnd-npc-command-interface.md) - Detailed interface specification
- [research.md](./research.md) - Technical decisions and rationale
