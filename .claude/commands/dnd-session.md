---
description: "Generate D&D 5E session outlines from natural language prompts using the session design guide"
allowed-tools: ["Bash"]
argument-hint: "<prompt> [--party-size <n>] [--party-level <n>] [--duration <hours>] [--focus <type>] [--output <folder>] [--quick]"
---

# Session Generator Command

Generate structured D&D 5E session outlines from natural language prompts. Uses `guides/session-design-guide.md` as the source of truth for encounter variety, pacing, and resource management.

**Implementation**: `src/commands/session.ts`

## Command Syntax

```
/dnd-session <prompt> [options]
```

## Parameters

### Required
- **prompt**: Natural language description of session theme/goal (minimum 5 characters)

### Optional
- **--party-size, -p**: Number of players (1-8, default: 4)
- **--party-level, -l**: Average party level (1-20, default: 5)
- **--duration, -d**: Session length in hours (1-8, default: 4)
- **--focus, -f**: Encounter type priority: combat, roleplay, exploration, balanced (default: balanced)
- **--output, -o**: Custom folder name in `sessions/` directory (default: auto-generated from title)
- **--quick, -q**: Skip interactive mode, use all defaults; with `--quick` alone, outputs to terminal only

## Execution

Execute the command using:

```bash
npx tsx src/commands/session.ts "<prompt>" [options]
```

## Exit Codes

- **0**: Success - session generated
- **1**: Validation error - invalid input parameters
- **2**: File system error - cannot write output file
- **3**: Generation warning - session created with warnings
- **99**: Unexpected error

## Usage Examples

### Basic Session Generation
```bash
/dnd-session "The party must infiltrate a noble's estate to steal evidence of treason"
```

### Full Customization with Custom Folder
```bash
/dnd-session "Dragon's lair assault" --party-size 5 --party-level 12 --duration 3 --focus combat --output dragon-session
```
Creates folder: `sessions/dragon-session/`

### Quick Mode - Terminal Only
```bash
/dnd-session "Political intrigue at the royal court" --quick
```
Outputs to terminal only, no folder created.

### Quick Mode with Folder Output
```bash
/dnd-session "Dungeon exploration" --quick --output my-dungeon
```
Creates folder: `sessions/my-dungeon/`

### Short Form Arguments
```bash
/dnd-session "Dungeon delve" -p 6 -l 8 -d 5 -f exploration
```

### Interactive Mode
```bash
/dnd-session
# Prompts for all parameters interactively
```

## Output Structure

### Folder Output (Default)

By default, sessions are generated to organized subfolders in `sessions/`:

```
sessions/{session-slug}/
  README.md        # Index with links to all components
  session.md       # Main session document
  dm-notes.md      # DM-only setting information, secrets, contingencies
  enemies/         # Stat blocks (only if combat encounters exist)
    goblin.md
    orc-captain.md
```

- **README.md**: Index with links to all session components
- **session.md**: Main session document (structure below)
- **dm-notes.md**: DM-only content including:
  - Setting background (location history, atmosphere, world context)
  - Character notes (motivations, hidden agendas)
  - Secrets and discoveries (with DCs)
  - Session management (pacing advice, timing notes)
  - Contingencies (alternative paths, backup encounters)
  - Future adventure connections (plot hooks)
- **enemies/**: Enemy stat blocks (from cache or generated via `/dnd-npc`)

### Terminal Output (`--quick` without `--output`)

Outputs the session document directly to terminal, no folder created.

### Session Document Contents

Generated session.md includes:

1. **Header**: Title, party info, duration, focus
2. **Location Overview**: Overall setting description with:
   - Atmospheric description and history hints
   - Environmental features (3-5 per location with mechanical notes)
3. **Encounters**: Ordered sequence with:
   - **Area Details**: Unique area name, description, sensory details, notable features
   - **Read Aloud**: DM-ready flavor text in second person (2-4 sentences)
   - **Key Figures**: Creative names for NPCs/creatures (avoids generic naming)
   - Type (Combat, Skill Challenge, Roleplay, Trap, Non-Combat)
   - Timing estimates
   - Intensity level (Low, Medium, High)
   - CR/DC values as appropriate
   - **Transitions**: Travel descriptions between encounters
4. **Intensity Curve**: Pacing phases (Opening, Rising, Climax, Resolution)
5. **Resource Management**: Rest placement, expected HP/spell attrition
6. **DM Notes**: Pacing adjustments, alternatives, backup encounters

## Focus Types

| Focus | Prioritizes | Good For |
|-------|-------------|----------|
| combat | Combat encounters, traps | Dungeon crawls, boss fights |
| roleplay | Roleplay, skill challenges | Intrigue, negotiation |
| exploration | Non-combat, traps, puzzles | Mystery, discovery |
| balanced | Mix of all types | Standard sessions |

## Integration with Other Commands

- Use `/dnd-npc` to generate stat blocks for combat encounters
- Use `/dnd-research` to gather lore for roleplay encounters
- Use `/dnd-validate` to check mechanical accuracy of generated content

## Related Documentation

- Specification: `specs/008-dnd-session-command/spec.md`
- Implementation Plan: `specs/008-dnd-session-command/plan.md`
- Session Design Guide: `guides/session-design-guide.md`
- Quickstart: `specs/008-dnd-session-command/quickstart.md`
