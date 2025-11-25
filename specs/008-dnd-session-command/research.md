# Research: D&D Session Command

**Feature**: 008-dnd-session-command
**Date**: 2025-11-24
**Status**: Complete

## Research Tasks

### 1. Session Design Guide Structure Analysis

**Task**: Analyze `guides/session-design-guide.md` to extract key data structures for implementation.

**Findings**:

The session design guide contains the following extractable data:

#### Encounter Types (Section 4)
| Type | Timing (Quick/Standard/Extended) | Resource Cost |
|------|----------------------------------|---------------|
| Combat | 20-30 / 45-60 / 75-90 min | High |
| Skill Challenge | 10-15 / 20-30 / 35-45 min | Low-Medium |
| Roleplay | 10-20 / 30-45 / 60+ min | Variable |
| Trap/Hazard | 5-10 / 10-20 / 25-35 min | Low-High |
| Non-Combat (Puzzle) | 10-15 / 20-30 / 40-50 min | Low |

#### DC Guidelines by Level (Section 8)
| Party Level | Easy | Medium | Hard | Very Hard |
|-------------|------|--------|------|-----------|
| 1-4 | 10 | 13 | 15 | 18 |
| 5-10 | 12 | 15 | 18 | 22 |
| 11-16 | 15 | 18 | 22 | 25 |
| 17-20 | 18 | 22 | 25 | 28 |

#### CR Quick Reference (Section 8)
| Difficulty | CR vs Party Level | XP Budget (4 players) |
|------------|------------------|----------------------|
| Easy | Level - 2 | 25 x level per player |
| Medium | Level | 50 x level per player |
| Hard | Level + 1 | 75 x level per player |
| Deadly | Level + 3 | 100 x level per player |

#### Trap Damage by Level (Section 8)
| Party Level | Setback | Dangerous | Deadly |
|-------------|---------|-----------|--------|
| 1-4 | 1d10 | 2d10 | 4d10 |
| 5-10 | 2d10 | 4d10 | 10d10 |
| 11-16 | 4d10 | 10d10 | 18d10 |
| 17-20 | 10d10 | 18d10 | 24d10 |

#### Pacing Guidelines (Section 8)
| Session Length | Encounters | Short Rests | Structure |
|----------------|------------|-------------|-----------|
| 2 hours | 2-3 | 0-1 | Quick opener, climax |
| 3 hours | 3-4 | 1 | Opener, 1-2 middle, climax |
| 4 hours | 4-5 | 1-2 | Standard structure |
| 5+ hours | 5-7 | 2 | Full adventuring day |

#### Intensity Curve Pattern (Section 6)
- Opening: Low-Medium intensity
- Rising Action: Medium-High intensity
- Climax: High intensity
- Resolution: Low-Medium intensity

**Decision**: Parse these tables into TypeScript lookup objects for deterministic value generation.

---

### 2. Existing Command Pattern Analysis

**Task**: Analyze `/dnd-npc` command implementation for pattern consistency.

**Findings**:

The `/dnd-npc` command (`src/commands/npc.ts`) demonstrates:

1. **Argument Parsing Pattern**:
   - Uses `process.argv.slice(2)` for args
   - Helper function `getArg(flag: string): string | null`
   - Supports `--quick` for non-interactive mode
   - Validates inputs with dedicated functions

2. **Interactive Mode**:
   - Uses `readline/promises` for prompts
   - `promptUser(question: string): Promise<string>`
   - Falls back to defaults when user skips

3. **Output Pattern**:
   - Console logging with `[Command Name]` prefix
   - Timing metrics displayed
   - File paths reported
   - Exit codes: 0 (success), 1 (validation), 2 (filesystem), 3 (partial), 99 (unexpected)

4. **Slash Command Definition**:
   - YAML frontmatter with description, allowed-tools, argument-hint
   - Implementation reference to TypeScript file
   - Command syntax documentation
   - Usage examples

**Decision**: Follow identical patterns for `/dnd-session` command structure.

---

### 3. Session Output Structure

**Task**: Define session outline markdown structure.

**Findings**:

Based on guide recommendations, a session outline should include:

1. **Header**:
   - Session title (from prompt)
   - Party info (size, level)
   - Duration target
   - Focus type

2. **Session Parameters**:
   - Assumed defaults noted
   - Resource expectations (short rests, spell slot usage)

3. **Encounter Sequence**:
   - Numbered encounters
   - For each encounter:
     - Type (combat/skill challenge/roleplay/trap/non-combat)
     - Title/description
     - Timing estimate
     - Intensity level
     - DC/CR values (if applicable)
     - Resource cost expectation

4. **Intensity Curve**:
   - Visual or textual representation
   - Phase labels (Opening, Rising, Climax, Resolution)

5. **Resource Management Notes**:
   - Suggested short rest points
   - Expected resource drain per encounter
   - Long rest timing (if applicable)

6. **DM Notes**:
   - Pacing adjustments
   - Alternative paths
   - Backup encounters

**Decision**: Create `src/templates/session-template.md` as base structure.

---

### 4. Prompt-to-Session Mapping

**Task**: Define how natural language prompts map to session elements.

**Findings**:

Key extraction targets from prompts:
- **Theme**: "infiltrate", "heist", "combat", "investigation", etc.
- **Location**: "castle", "dungeon", "forest", "city", etc.
- **Objective**: "steal", "rescue", "kill", "find", etc.
- **Tone indicators**: "tense", "comedic", "horror", etc.

Mapping rules:
- "infiltrate/heist" → Prioritize skill challenges, roleplay, traps
- "assault/combat" → Prioritize combat encounters
- "investigation" → Prioritize roleplay, non-combat puzzles
- "dungeon" → Include traps, combat, non-combat exploration

**Decision**: Theme detection drives encounter type weighting. Explicit `--focus` flag overrides theme inference.

---

### 5. Parameter Validation Rules

**Task**: Define validation constraints for all parameters.

**Findings**:

| Parameter | Valid Range | Default |
|-----------|-------------|---------|
| party-size | 1-8 | 4 |
| party-level | 1-20 | 5 |
| duration | 1-8 (hours) | 4 |
| focus | combat, roleplay, exploration, balanced | balanced |
| output | valid file path | none (terminal output) |

**Decision**: Validation functions follow `/dnd-npc` pattern with clear error messages.

---

## Summary

All research tasks complete. No NEEDS CLARIFICATION items remain.

**Key Decisions**:
1. Parse guide tables into TypeScript lookup objects
2. Follow `/dnd-npc` command implementation patterns
3. Output structured markdown with encounter sequence, intensity curve, and DM notes
4. Theme detection from prompts with `--focus` override
5. Standard parameter validation with sensible defaults

**Next Steps**: Phase 1 - Data model and contracts generation.
