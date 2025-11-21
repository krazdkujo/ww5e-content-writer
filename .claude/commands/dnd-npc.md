---
description: "Generate D&D 5E NPCs deterministically using interactive workflow"
allowed-tools: ["Bash"]
argument-hint: "[--quick] [--party-size <n>] [--party-level <n>] [--cr <n>] [--name <name>] [--difficulty <diff>] [--type <type>] [--size <size>] [--alignment <align>] [--setting <setting>]"
---

# NPC Generator Command

Interactive command for generating D&D 5E NPCs using the deterministic enemy generation workflow.

**Implementation**: `src/commands/npc.ts`

## Command Syntax

```
/dnd-npc [--quick] [--party-size <n>] [--party-level <n>] [--cr <n>] [--name <name>] [--difficulty <diff>] [--type <type>] [--size <size>] [--alignment <align>] [--setting <setting>]
```

## Parameters (All Optional)

- **--quick**: Skip interactive questions, use defaults
- **--party-size**: Party size (1-8, default 4)
- **--party-level**: Average party level (1-20)
- **--cr**: Override CR calculation (0-30)
- **--difficulty**: Encounter difficulty (easy/medium/hard/deadly, default medium)
- **--type**: Creature type (default humanoid)
- **--size**: Size (Tiny/Small/Medium/Large/Huge/Gargantuan, default Medium)
- **--alignment**: Alignment (optional)
- **--setting**: Campaign setting theme (optional)
- **--name**: NPC name (optional, auto-generated if not provided)

## Execution

Execute the command using:

```bash
npx tsx src/commands/npc.ts [arguments]
```

## Error Codes

- **0**: Success
- **1**: Validation error (invalid input, conflicting parameters)
- **2**: File system error (cannot create directories)
- **3**: Generation failure (reserved for agent errors)
- **99**: Unexpected error

## Usage Examples

### Interactive Mode
```bash
/dnd-npc
# Prompts for CR method, then party info or direct CR, then customizations
```

### Quick Mode with Party
```bash
/dnd-npc --quick --party-level 5 --party-size 4 --difficulty hard
```

### Quick Mode with Direct CR
```bash
/dnd-npc --quick --cr 3 --name "Goblin Shaman" --type humanoid --size Small
```

### Full Customization
```bash
/dnd-npc --quick --party-level 10 --party-size 5 --difficulty deadly --name "Ancient Lich" --type undead --size Large --alignment "lawful evil" --setting "Dark Fantasy"
```

## Features

- **Dual CR Input Methods**: Calculate CR from party profile OR specify CR directly
- **Interactive Prompts**: Guided workflow for users unfamiliar with command-line arguments
- **Input Validation**: All inputs validated before generation (party level 1-20, party size 1-8, CR 0-30)
- **Slug Disambiguation**: Automatically handles name collisions with numeric suffixes
- **Comprehensive Output**: Displays NPC stats, file paths, CR breakdown, and balance warnings
- **Deterministic Generation**: Uses existing EnemyGeneratorAgent for consistent results

## Implementation Details

See `src/commands/npc.ts` for the full implementation. The command:

1. Parses command-line arguments
2. Validates inputs
3. Prompts for missing information (if not in quick mode)
4. Builds `GenerateEnemyInput` from validated data
5. Invokes `EnemyGeneratorAgent.generate()`
6. Displays results with file paths and balance warnings

## Related Documentation

- Specification: `specs/003-npc-slash-command/spec.md`
- Implementation Plan: `specs/003-npc-slash-command/plan.md`
- Quickstart Guide: `specs/003-npc-slash-command/quickstart.md`
- Tasks: `specs/003-npc-slash-command/tasks.md`
