# Quickstart Guide: Using Renamed Slash Commands

**Feature**: Standardize Slash Command Naming
**Date**: 2025-11-20

## What Changed?

The `/npc` command has been renamed to `/dnd-npc` to maintain consistency with other D&D content generation commands.

## Migration Guide

### Old Command (No Longer Works)

```bash
/npc
/npc --quick --party-level 5
/npc --quick --cr 3 --name "Goblin Shaman"
```

### New Command (Required)

```bash
/dnd-npc
/dnd-npc --quick --party-level 5
/dnd-npc --quick --cr 3 --name "Goblin Shaman"
```

**What's Different?**
- Only the command name changed: `/npc` → `/dnd-npc`
- All arguments, options, and behavior remain identical
- Command still does exactly the same thing

## Quick Start

### Basic Usage

Generate an NPC with interactive prompts:

```bash
/dnd-npc
```

You'll be prompted for:
1. CR calculation method (party-based or direct CR)
2. Party details (if party-based) or CR value (if direct)
3. Optional customizations (name, type, size, alignment, setting)

### Quick Mode (No Prompts)

Generate an NPC from party profile:

```bash
/dnd-npc --quick --party-level 5 --party-size 4 --difficulty hard
```

Generate an NPC from direct CR:

```bash
/dnd-npc --quick --cr 3
```

### Full Customization

```bash
/dnd-npc --quick --party-level 10 --party-size 5 --difficulty deadly \
  --name "Ancient Lich" --type undead --size Large \
  --alignment "lawful evil" --setting "Dark Fantasy"
```

## All D&D Commands

After this change, all D&D content generation commands use the `/dnd-` prefix:

### /dnd-npc
Generate D&D 5E NPCs deterministically.

```bash
/dnd-npc --quick --party-level 5
```

**Output**: NPC stat block in `sources/enemies/{slug}/v{n}.md`

---

### /dnd-research
Fetch D&D entities from 5e.tools and cache locally.

```bash
/dnd-research vampire
/dnd-research fireball --category spells
/dnd-research vampire --force-refetch
```

**Output**:
- `sources/5etools/{category}/{entity}.json` - Cached data
- `sources/5etools/{category}/{entity}.meta.json` - Metadata
- `{entity}-research.md` - Research document

---

### /dnd-flavor
Apply setting-appropriate tone to D&D content.

```bash
/dnd-flavor vampire-lord.md --setting examples/settings/gothic-horror.md
/dnd-flavor goblin-raider.md --setting comedic-fantasy.md
/dnd-flavor wizard-npc.md --output custom-path.md
```

**Output**: `{content-file}-flavored.md` (or custom path)

---

### /dnd-validate
Verify citations, mechanical correctness, and cross-references.

```bash
/dnd-validate vampire-lord-flavored.md
/dnd-validate vampire-lord-flavored.md --strict
```

**Output**: Validation report with errors/warnings

---

## Discovering Commands

### Tab Completion

Type `/dnd-` and press Tab to see all D&D commands:

```bash
/dnd-<TAB>
# Shows:
#   /dnd-flavor
#   /dnd-npc
#   /dnd-research
#   /dnd-validate
```

### Command Help

Get help for a specific command:

```bash
/dnd-npc --help
```

## Updating Your Workflow

### 1. Search Your Scripts

If you have any saved scripts or documentation that use `/npc`:

```bash
# Search your files
grep -r "/npc" your-scripts-directory/

# Replace with /dnd-npc
```

### 2. Update Bookmarks

If you have bookmarked command examples:
- Replace `/npc` with `/dnd-npc`
- All other parts remain the same

### 3. Update Muscle Memory

If you're used to typing `/npc`:
- New command is `/dnd-npc` (just add `dnd-` prefix)
- Use tab completion: Type `/dn` + Tab → `/dnd-` → `n` + Tab → `/dnd-npc`

## Examples

### Example 1: Quick Enemy for Combat

**Scenario**: Need a challenging enemy for a level 5 party during session prep.

**Command**:
```bash
/dnd-npc --quick --party-level 5 --party-size 4 --difficulty hard
```

**Result**: CR 5 enemy stat block generated in `sources/enemies/`

---

### Example 2: Named Boss with Specific Theme

**Scenario**: Creating a final boss for your gothic horror campaign.

**Command**:
```bash
/dnd-npc --quick --party-level 10 --party-size 5 --difficulty deadly \
  --name "Countess Strahd" --type undead --alignment "lawful evil" \
  --setting "Gothic Horror"
```

**Result**: CR 13 undead boss with gothic horror flavor

---

### Example 3: Testing Different CR Values

**Scenario**: Experimenting with different difficulty levels for the same encounter.

**Commands**:
```bash
# Easy encounter
/dnd-npc --quick --cr 2 --name "Goblin Scout"

# Medium encounter
/dnd-npc --quick --cr 3 --name "Goblin Champion"

# Hard encounter
/dnd-npc --quick --cr 5 --name "Goblin Warlord"
```

**Result**: Three NPCs with different power levels for comparison

---

### Example 4: Full D&D Content Workflow

**Scenario**: Creating a vampire lord encounter with flavor.

**Step 1**: Research the creature
```bash
/dnd-research vampire
```

**Step 2**: Generate the NPC
```bash
/dnd-npc --quick --party-level 10 --party-size 4 --difficulty deadly \
  --name "Lord Ravenloft" --type undead --setting "Gothic Horror"
```

**Step 3**: Apply setting flavor (if needed)
```bash
/dnd-flavor sources/enemies/lord-ravenloft/v1.md \
  --setting examples/settings/gothic-horror.md
```

**Step 4**: Validate the final content
```bash
/dnd-validate sources/enemies/lord-ravenloft/v1-flavored.md
```

**Result**: Fully researched, generated, flavored, and validated vampire lord stat block

---

## Troubleshooting

### "Command not found: /npc"

**Problem**: You're using the old command name.

**Solution**: Use `/dnd-npc` instead of `/npc`.

---

### "I keep typing /npc out of habit"

**Problem**: Muscle memory from old command name.

**Solution**:
1. Use tab completion: `/dn` + Tab → `/dnd-`
2. Create a shell alias (if supported):
   ```bash
   alias npc='/dnd-npc'
   ```

---

### "Which commands changed?"

**Problem**: Unsure what else might have changed.

**Solution**: Only `/npc` changed to `/dnd-npc`. All other commands remain the same:
- `/dnd-research` (no change)
- `/dnd-flavor` (no change)
- `/dnd-validate` (no change)
- All `/speckit.*` commands (no change)

---

## Common Command Patterns

### Interactive Mode (Guided Prompts)

```bash
/dnd-npc
# Prompts guide you through:
# 1. Choose CR method
# 2. Enter party details OR CR value
# 3. Optional customizations
```

**Use when**: Learning the command or unsure about options

---

### Quick Mode (No Prompts)

```bash
/dnd-npc --quick [options]
```

**Use when**: You know exactly what you want

---

### Party-Based CR Calculation

```bash
/dnd-npc --quick --party-level <level> --party-size <size> --difficulty <diff>
```

**Use when**: Balancing encounters for specific party

---

### Direct CR Specification

```bash
/dnd-npc --quick --cr <cr-value>
```

**Use when**: You know the exact CR you want

---

## Advanced Usage

### Generating Multiple NPCs

Generate a group of enemies with different roles:

```bash
# Boss
/dnd-npc --quick --cr 5 --name "Orc Warlord" --type humanoid

# Minions
/dnd-npc --quick --cr 1 --name "Orc Grunt" --type humanoid
/dnd-npc --quick --cr 1 --name "Orc Grunt" --type humanoid
/dnd-npc --quick --cr 1 --name "Orc Grunt" --type humanoid

# Support
/dnd-npc --quick --cr 3 --name "Orc Shaman" --type humanoid
```

### Testing Different Settings

Generate same NPC with different setting themes:

```bash
/dnd-npc --quick --cr 3 --name "Shadow Assassin" --setting "Gothic Horror"
/dnd-npc --quick --cr 3 --name "Shadow Assassin" --setting "Comedic Fantasy"
/dnd-npc --quick --cr 3 --name "Shadow Assassin" --setting "Neutral"
```

### Iterating on NPC Design

Generate multiple versions to find the right balance:

```bash
# Try different CRs
/dnd-npc --quick --cr 4 --name "Test Enemy"
/dnd-npc --quick --cr 5 --name "Test Enemy"  # Creates v2
/dnd-npc --quick --cr 6 --name "Test Enemy"  # Creates v3

# Review versions in sources/enemies/test-enemy/
```

## Related Documentation

- **Original NPC Command Spec**: [specs/003-npc-slash-command/spec.md](../003-npc-slash-command/spec.md)
- **NPC Command Details**: [.claude/commands/dnd-npc.md](../../.claude/commands/dnd-npc.md)
- **Project README**: [README.md](../../README.md)

## Future Commands

Watch for these additional D&D commands following the same `/dnd-` pattern:

- `/dnd-monster` - Generate monster stat blocks (planned)
- `/dnd-spell` - Generate spell descriptions (planned)
- `/dnd-encounter` - Generate combat encounters (planned)
- `/dnd-item` - Generate magic items (planned)
- `/dnd-location` - Generate adventure locations (planned)

All will follow the same consistent naming pattern for easy discovery and use.

---

**Summary**: Just replace `/npc` with `/dnd-npc` in your workflows. Everything else works identically.
