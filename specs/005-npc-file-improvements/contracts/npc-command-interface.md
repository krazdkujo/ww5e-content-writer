# NPC Command Interface Contract

**Feature**: 005-npc-file-improvements
**Date**: 2025-11-20
**Status**: Updated for enhanced file naming and CR documentation

## Overview

This contract defines the updated interface for the `/dnd-npc` command to support new file naming patterns (`{slug}-v{number}.md`, `{slug}-latest.md`) and automatic CR documentation generation (`{slug}-v{number}-cr.md`).

## Command Signature

```bash
npx tsx src/commands/npc.ts [OPTIONS]
```

### Input Parameters (Unchanged)

| Flag | Type | Required | Description | Validation |
|------|------|----------|-------------|------------|
| `--quick` | boolean | No | Skip interactive prompts | Flag presence |
| `--party-size` | number | Conditional | Number of players (1-8) | Required if using party-based CR |
| `--party-level` | number | Conditional | Party level (1-20) | Required if using party-based CR |
| `--difficulty` | string | No | Encounter difficulty | One of: easy, medium (default), hard, deadly |
| `--cr` | number | Conditional | Direct CR specification (0-30) | Required if NOT using party-based |
| `--name` | string | No | NPC name | Freeform text |
| `--type` | string | No | Creature type | D&D 5E creature type |
| `--size` | string | No | Creature size | One of: Tiny, Small, Medium (default), Large, Huge, Gargantuan |
| `--alignment` | string | No | Creature alignment | D&D alignment system |
| `--setting` | string | No | Campaign setting | Freeform text |

**Conflict Validation**: Cannot provide both `--party-level`/`--party-size` and `--cr` (mutually exclusive).

### Output Format (Enhanced)

#### Console Output

```
[NPC Generator] Starting NPC creation workflow...

[Enemy Generator] Generating NPC: Swamp Goblin Shaman (CR 5)...
[Enemy Generator] ✓ NPC generated successfully

[CR Documentation] Generating CR documentation...
[CR Documentation] ✓ CR documentation created

[NPC Generator] ✓ NPC creation complete!

Files created:
  NPC Stat Block: sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1.md
  CR Documentation: sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1-cr.md
  Latest Link: sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-latest.md

NPC Details:
  Name: Swamp Goblin Shaman
  CR: 5
  HP: 112
  AC: 16

Time: 3.2s
```

#### File Outputs (New)

1. **Version File** (renamed from `v{number}.md`):
   - **Path**: `sources/enemies/{slug}/{slug}-v{number}.md`
   - **Format**: Markdown stat block (existing format, new filename)
   - **Example**: `sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1.md`

2. **CR Documentation File** (NEW):
   - **Path**: `sources/enemies/{slug}/{slug}-v{number}-cr.md`
   - **Format**: Structured markdown (see CR Documentation Format below)
   - **Example**: `sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1-cr.md`

3. **Latest Link** (renamed from `latest.md`):
   - **Path**: `sources/enemies/{slug}/{slug}-latest.md`
   - **Implementation**: Symlink (if supported) or file copy
   - **Example**: `sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-latest.md`

4. **Metadata** (updated):
   - **Path**: `sources/enemies/{slug}/metadata.json`
   - **Changes**: Added `crDocumentationPath` to version entries, `fileNamingVersion` field

#### Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | Input validation error (invalid CR, party size, etc.) |
| 2 | File system error (cannot create directory, permission denied) |
| 3 | CR documentation generation failed (non-blocking, NPC still created) |

---

## CR Documentation Format

The `{slug}-v{number}-cr.md` file follows this structured markdown format:

```markdown
# Challenge Rating Documentation: {NPC Name} (CR {X})

**Version**: v{number}
**Generated**: {ISO 8601 timestamp}
**Calculation Method**: {Party-Based | Direct Specification}

---

## Summary

**Assigned CR**: {number}
**Defensive CR**: {number} (HP-based with AC adjustment)
**Offensive CR**: {number} (DPR-based with attack bonus adjustment)
**CR Variance**: {number} (difference between defensive and offensive)

{If variance > 0.5: **⚠️ Warning**: CR variance exceeds 0.5, indicating potential balance concerns}

---

## Input Parameters

### {Party-Based CR | Direct CR Specification}

{If party-based:}
- **Party Size**: {number} players
- **Party Level**: {number}
- **Encounter Difficulty**: {easy|medium|hard|deadly}
- **Calculated CR**: {number} (from XP threshold table)

{If direct CR:}
- **Specified CR**: {number} (user-provided)

---

## Reference Creatures

{For each reference creature (2-3 recommended):}
### {Creature Name} (CR {X})
- **Source**: {Book Abbreviation} p.{Page}
- **Type**: {Creature Type}
- **Role**: {Offensive | Defensive | Balanced}
- **Key Features**: {Brief description of why this creature was selected}

---

## Ability Breakdown

{For each significant ability:}
### {Ability Name} ({Category}: {Offensive|Defensive|Utility})
- **CR Impact**: {+/-X}
- **Effect**: {Brief mechanical description}

{If custom ability:}
- **Based on**: {Source Ability} ({Source Book} p.{Page})
- **Modifications**:
  - {Modification 1} (e.g., "damage 6d6→8d6")
  - {Modification 2} (e.g., "range 150ft→120ft")
- **CR Impact Rationale**: {Why this modification affects CR}

{If standard ability:}
- **Source**: {Official source or DMG calculation}

---

## CR Calculation Details

### Defensive CR Calculation
1. **Base HP**: {number}
2. **AC Adjustment**: {+/-X} (AC {number} vs. expected {number} for CR)
3. **Resistance/Immunity Multiplier**: {multiplier}x (if applicable)
4. **Final Defensive CR**: {number}

### Offensive CR Calculation
1. **Base DPR**: {number} (damage per round)
2. **Attack Bonus Adjustment**: {+/-X} (bonus {number} vs. expected {number} for CR)
3. **Save DC Adjustment**: {+/-X} (if applicable)
4. **Final Offensive CR**: {number}

### Final CR
- **Average**: ({defensive CR} + {offensive CR}) / 2 = {final CR}
- **Rounded**: {assigned CR}

---

## Generation Metadata

- **Generated At**: {ISO 8601 timestamp}
- **NPC Slug**: {slug}
- **Version**: {number}
- **Generator**: WW5E Content Writer v{version}
```

### Example CR Documentation

```markdown
# Challenge Rating Documentation: Swamp Goblin Shaman (CR 5)

**Version**: v1
**Generated**: 2025-11-20T10:30:00Z
**Calculation Method**: Party-Based

---

## Summary

**Assigned CR**: 5
**Defensive CR**: 4.8 (HP-based with AC adjustment)
**Offensive CR**: 5.2 (DPR-based with attack bonus adjustment)
**CR Variance**: 0.4

---

## Input Parameters

### Party-Based CR Calculation

- **Party Size**: 4 players
- **Party Level**: 5
- **Encounter Difficulty**: Medium
- **Calculated CR**: 5 (from XP threshold table: 1,800 XP for medium encounter)

---

## Reference Creatures

### Hill Giant (CR 5)
- **Source**: MM p.155
- **Type**: Giant
- **Role**: Offensive
- **Key Features**: High damage output with greatclub attacks, simple tactics

### Otyugh (CR 5)
- **Source**: MM p.248
- **Type**: Aberration
- **Role**: Defensive
- **Key Features**: High HP, multiple resistances, grappling control

### Shambling Mound (CR 5)
- **Source**: MM p.270
- **Type**: Plant
- **Role**: Balanced
- **Key Features**: Lightning absorption, engulf ability, moderate HP and damage

---

## Ability Breakdown

### Swamp Strike (Offensive)
- **CR Impact**: +1
- **Effect**: Melee weapon attack dealing 2d8+3 necrotic damage, heals shaman for half damage dealt
- **Based on**: Vampiric Touch (PHB p.285)
- **Modifications**:
  - Weapon attack instead of spell attack
  - Reduced healing from full damage to half damage
- **CR Impact Rationale**: Life drain adds sustain, +1 CR for combined offense/defense

### Spellcasting (Utility/Offensive)
- **CR Impact**: +1
- **Effect**: 3rd-level spellcaster (Druid), DC 13 spell save, +5 to hit with spell attacks
- **Source**: DMG Spellcasting Monster table (p.274)
- **Spells Include**: Fog Cloud, Entangle, Moonbeam

### Goblin Cunning (Defensive)
- **CR Impact**: +0.5
- **Effect**: Advantage on Dexterity and Constitution saving throws against magic
- **Source**: Standard goblinoid trait (MM p.166)
- **CR Impact Rationale**: Improved save survivability justifies +0.5 CR

---

## CR Calculation Details

### Defensive CR Calculation
1. **Base HP**: 112 (16d6 + 48)
2. **AC Adjustment**: +1 (AC 16 vs. expected 15 for CR 5)
3. **Resistance/Immunity Multiplier**: 1x (no resistances)
4. **Final Defensive CR**: 4.8

### Offensive CR Calculation
1. **Base DPR**: 27 (2d8+3 × 2 attacks + cantrip)
2. **Attack Bonus Adjustment**: +1 (bonus +6 vs. expected +5 for CR 5)
3. **Save DC Adjustment**: 0 (DC 13 matches expected for CR 5)
4. **Final Offensive CR**: 5.2

### Final CR
- **Average**: (4.8 + 5.2) / 2 = 5.0
- **Rounded**: 5

---

## Generation Metadata

- **Generated At**: 2025-11-20T10:30:00Z
- **NPC Slug**: swamp-goblin-shaman
- **Version**: 1
- **Generator**: WW5E Content Writer v0.1.0
```

---

## Migration Behavior

### New NPC Creation
- Creates files with new naming pattern immediately
- Sets `fileNamingVersion: "slug-prefixed"` in metadata.json
- No deprecated files created

### Regenerating Existing NPC (with legacy naming)
1. Detects `fileNamingVersion: "legacy"` (or field missing)
2. Creates NEW version file with slug prefix: `{slug}-v{X}.md`
3. Creates NEW CR documentation: `{slug}-v{X}-cr.md`
4. Creates NEW latest link: `{slug}-latest.md` (alongside old `latest.md`)
5. Marks old `latest.md` as deprecated in metadata:
   ```json
   {
     "fileNamingVersion": "slug-prefixed",
     "migrationStatus": "in-progress",
     "deprecatedFiles": ["latest.md"]
   }
   ```
6. Logs migration notice: `[Migration] Created new naming format; old 'latest.md' marked for removal`

### Cleanup (Future)
- Manual command or time-based trigger removes files in `deprecatedFiles[]`
- Updates `migrationStatus: "completed"`
- Clears `deprecatedFiles: []`

---

## Error Handling

### Non-Blocking Errors

**CR Documentation Generation Fails**:
- NPC stat block still created successfully
- Warning logged: `[CR Documentation] ⚠️ Failed to generate CR documentation: {error}`
- Exit code 3 (indicates partial success)
- `crDocumentationPath` set to `null` in metadata

### Blocking Errors

**File Naming Conflicts**:
- If `{slug}-v{X}.md` already exists: Increment to next version number
- If slug directory cannot be created: Exit code 2 with clear error message

**Invalid Input Parameters**:
- CR out of range (0-30): Exit code 1
- Party level out of range (1-20): Exit code 1
- Conflicting CR methods (party + direct): Exit code 1

---

## Backward Compatibility

- **Reading old files**: System can still read `v1.md`, `latest.md` files
- **New generations**: Always use new naming pattern (`{slug}-v1.md`)
- **Gradual migration**: Both naming patterns coexist during transition
- **No breaking changes**: Existing workflows continue to function

---

## Testing Contract

### Unit Tests
- File naming functions produce correct `{slug}-v{number}.md` format
- CR documentation generation with various input types
- Migration logic correctly marks deprecated files

### Integration Tests
- End-to-end NPC creation with CR documentation
- Verify all files created with correct names
- Migration scenario: regenerate NPC with legacy naming
- Edge cases: very long slugs, special characters in NPC names

### Performance Tests
- CR documentation generation completes within 5 seconds (SC-002)
- File creation does not significantly increase total command runtime

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-20 | Initial version with enhanced file naming and CR documentation |
