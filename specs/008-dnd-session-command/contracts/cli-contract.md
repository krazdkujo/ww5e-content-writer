# CLI Contract: /dnd-session Command

**Feature**: 008-dnd-session-command
**Date**: 2025-11-24

## Command Signature

```
/dnd-session <prompt> [options]
```

## Arguments

| Argument | Required | Type | Description |
|----------|----------|------|-------------|
| `<prompt>` | Yes | string | Natural language description of session theme/goals |

## Options

| Option | Short | Type | Default | Description |
|--------|-------|------|---------|-------------|
| `--party-size` | `-p` | integer | 4 | Number of players (1-8) |
| `--party-level` | `-l` | integer | 5 | Average party level (1-20) |
| `--duration` | `-d` | number | 4 | Session length in hours (1-8) |
| `--focus` | `-f` | enum | balanced | Encounter type priority: combat, roleplay, exploration, balanced |
| `--output` | `-o` | path | null | Output file path (terminal if omitted) |
| `--quick` | `-q` | flag | false | Skip interactive mode, use all defaults |

## Input Validation

### Prompt
- Must be non-empty string
- Minimum 5 characters
- Error: `"Session theme prompt is required (minimum 5 characters)"`

### Party Size
- Integer between 1 and 8 inclusive
- Error: `"Party size must be between 1 and 8"`

### Party Level
- Integer between 1 and 20 inclusive
- Error: `"Party level must be between 1 and 20"`

### Duration
- Number between 1 and 8 inclusive
- Supports decimals (e.g., 2.5)
- Error: `"Duration must be between 1 and 8 hours"`

### Focus
- Must be one of: combat, roleplay, exploration, balanced
- Case-insensitive
- Error: `"Focus must be: combat, roleplay, exploration, or balanced"`

### Output
- If provided, must end with `.md`
- Parent directory must exist
- Error: `"Output path must end with .md and parent directory must exist"`

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success - session generated |
| 1 | Validation error - invalid input parameters |
| 2 | File system error - cannot write output file |
| 3 | Generation warning - session created with warnings |
| 99 | Unexpected error |

## Output Format

### Terminal Output (no --output)

```
[Session Generator] Starting session generation...

[Session Generator] Parameters:
  - Prompt: "The party must infiltrate a noble's estate"
  - Party: 4 players, level 5
  - Duration: 4 hours
  - Focus: balanced

[Session Generator] Generating session outline...

============================================================
SESSION OUTLINE: Infiltration of House Valorian
============================================================

Theme: Heist / Infiltration
Party: 4 players, level 5
Duration: 4 hours (estimated: 3h 45m)
Focus: Balanced

--- Encounters ---

1. [ROLEPLAY - Low] The Invitation (20 min)
   Gathering intel at the market about the noble's schedule.
   DC: 13 (Persuasion/Investigation)

2. [SKILL CHALLENGE - Medium] Scaling the Walls (25 min)
   5 successes before 3 failures to breach the estate.
   DC: 15 (Athletics, Stealth, Perception)

3. [TRAP - Medium] The Trapped Corridor (15 min)
   Pressure plate dart trap guarding the study.
   Detection DC: 14, Disarm DC: 14
   Damage: 2d10 piercing (DC 13 Dex save for half)

4. [COMBAT - High] Guards Alerted! (45 min)
   4 guards (CR 1/8 each) + 1 veteran (CR 3)
   Total CR: ~4 (Hard encounter)

5. [NON-COMBAT - Low] The Evidence (20 min)
   Searching the study, deciphering coded letters.
   Investigation DC: 15, Intelligence DC: 18 for hints

--- Intensity Curve ---

Opening (20 min): Low - Roleplay intel gathering
Rising (40 min): Medium - Infiltration and traps
Climax (45 min): High - Combat with guards
Resolution (20 min): Low - Evidence and escape

--- Resource Management ---

Short Rests: 1 (after climax combat)
Expected HP Attrition: Moderate
Expected Spell Usage: Moderate
Note: Front-load utility spells for infiltration; save combat resources

--- DM Notes ---

Pacing: If roleplay runs long, compress skill challenge
Alternatives: Social approach possible (forged invitation)
Backup: Add pursuit encounter if party escapes too easily

============================================================
[Session Generator] Done! (1.2s)
============================================================
```

### File Output (with --output)

Markdown file containing structured session outline (same content as terminal, formatted for file storage).

## Examples

### Basic Usage
```bash
/dnd-session "The party must clear a goblin-infested mine"
```

### Full Customization
```bash
/dnd-session "Dragon's lair assault" --party-size 5 --party-level 12 --duration 3 --focus combat --output dragon-session.md
```

### Quick Mode
```bash
/dnd-session "Political intrigue at the royal court" --quick
```

### Short Form
```bash
/dnd-session "Dungeon delve" -p 6 -l 8 -d 5 -f exploration
```

## Interactive Mode

When invoked without `--quick` and missing parameters, enters interactive mode:

```
[Session Generator] Interactive mode - answering a few questions.

What is the session theme/goal?
> The party must rescue hostages from cultists

How many players in the party? (default: 4) [1-8]:
> 5

What is the average party level? (default: 5) [1-20]:
> 7

How long is the session? (default: 4 hours) [1-8]:
> 3

Session focus? (default: balanced) [combat/roleplay/exploration/balanced]:
> combat

Save to file? (leave blank for terminal output):
> cultist-rescue.md
```

## Error Messages

| Scenario | Message |
|----------|---------|
| Empty prompt | `[Session Generator] ERROR: Session theme prompt is required` |
| Invalid party size | `[Session Generator] ERROR: Party size must be between 1 and 8` |
| Invalid level | `[Session Generator] ERROR: Party level must be between 1 and 20` |
| Invalid duration | `[Session Generator] ERROR: Duration must be between 1 and 8 hours` |
| Invalid focus | `[Session Generator] ERROR: Focus must be: combat, roleplay, exploration, or balanced` |
| Output path error | `[Session Generator] ERROR: Cannot write to output path: [reason]` |
