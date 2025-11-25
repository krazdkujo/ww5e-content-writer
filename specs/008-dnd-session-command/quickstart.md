# Quickstart: /dnd-session Command

**Feature**: 008-dnd-session-command
**Date**: 2025-11-24

## Overview

The `/dnd-session` command generates structured D&D 5E session outlines from natural language prompts. It applies best practices from the session design guide for encounter variety, pacing, and resource management.

## Quick Examples

### Generate a Basic Session
```bash
/dnd-session "The party must clear a goblin-infested mine"
```

### Generate with Custom Party
```bash
/dnd-session "Dragon's lair assault" --party-size 5 --party-level 12
```

### Generate for Specific Duration
```bash
/dnd-session "Political intrigue at court" --duration 3 --focus roleplay
```

### Save to File
```bash
/dnd-session "Dungeon delve" --output my-session.md
```

## Parameters

| Parameter | Default | Range | Description |
|-----------|---------|-------|-------------|
| `<prompt>` | Required | - | Session theme/goal in plain language |
| `--party-size` | 4 | 1-8 | Number of players |
| `--party-level` | 5 | 1-20 | Average character level |
| `--duration` | 4 | 1-8 hours | Target session length |
| `--focus` | balanced | combat/roleplay/exploration/balanced | Encounter type priority |
| `--output` | terminal | file path | Output destination |
| `--quick` | off | flag | Skip interactive prompts |

## Output Structure

Generated sessions include:

1. **Header**: Title, party info, duration, focus
2. **Encounters**: Ordered sequence with timing, intensity, CR/DC
3. **Intensity Curve**: Pacing phases (opening, rising, climax, resolution)
4. **Resource Management**: Rest placement, expected attrition
5. **DM Notes**: Pacing adjustments, alternatives, backups

## Focus Types

| Focus | Prioritizes | Good For |
|-------|-------------|----------|
| `combat` | Combat encounters, traps | Dungeon crawls, boss fights |
| `roleplay` | Roleplay, skill challenges | Intrigue, negotiation |
| `exploration` | Non-combat, traps, puzzles | Mystery, discovery |
| `balanced` | Mix of all types | Standard sessions |

## Integration with Other Commands

- Use `/dnd-npc` to generate stat blocks for combat encounters
- Use `/dnd-research` to gather lore for roleplay encounters
- Use `/dnd-validate` to check mechanical accuracy

## File Storage

Generated sessions are saved to `sessions/` directory when using `--output`:

```
sessions/
├── goblin-mine-session.md
├── dragon-assault-session.md
└── court-intrigue-session.md
```

## Development

### Implementation Files

```
src/commands/session.ts         # Command entry point
src/models/SessionOutline.ts    # Data models
src/services/sessionGenerator.ts # Generation logic
src/services/guideParser.ts     # Table lookups
.claude/commands/dnd-session.md # Slash command definition
```

### Running the Command

```bash
npx tsx src/commands/session.ts "<prompt>" [options]
```

### Testing

```bash
# Basic generation
/dnd-session "Test session"

# Verify timing accuracy
/dnd-session "Test session" --duration 2
# Check: Total time should be ~2 hours

# Verify CR scaling
/dnd-session "Combat test" --party-level 15 --focus combat
# Check: CR values should be 13-18 range
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Prompt required" | Provide a session theme in quotes |
| "Invalid party size" | Use value between 1-8 |
| "Invalid level" | Use value between 1-20 |
| "Cannot write file" | Check output path and permissions |
| Timing mismatch | Adjust duration parameter or edit encounters |

## Next Steps

After generating a session:
1. Review encounter sequence for narrative flow
2. Generate NPCs for combat encounters with `/dnd-npc`
3. Add custom details to roleplay encounters
4. Adjust timing estimates based on your table's pace
5. Save finalized session for reference during play
