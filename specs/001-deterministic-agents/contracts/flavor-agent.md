# Flavor Agent Contract

**Agent**: `/dnd.flavor`
**Version**: 1.0.0
**Feature**: 001-deterministic-agents

## Purpose

Apply setting-appropriate narrative flavor to D&D content (stat blocks, locations, items) while preserving mechanical accuracy. Reads cached source data and setting tone guidelines to produce flavored markdown content.

---

## Input Contract

### Command Syntax
```bash
/dnd.flavor <content-file> [--setting <setting-file>] [--output <output-path>]
```

### Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `content-file` | path | Yes | Path to mechanically complete content file (stat block, location, item) | `vampire-lord.md` |
| `--setting` | path | No | Path to setting document (defaults to neutral tone) | `settings/gothic-horror.md` |
| `--output` | path | No | Output path (defaults to `{content-file}-flavored.md`) | `output/vampire-lord-final.md` |

### Setting Document Format

If `--setting` provided, must conform to Setting Document schema in data-model.md:
- Tone descriptors (dark/comedic/heroic/etc.)
- Voice guidelines with examples
- Forbidden elements list
- Content policy constraints

If `--setting` omitted, agent uses **neutral Player's Handbook tone**:
- Descriptive but not overly dramatic
- No humor or horror tropes
- Suitable for general audience (PG-13)

### Content File Requirements

Input content file must:
- Contain valid D&D mechanical data (stat block, spell description, item stats)
- Include source citation: `Source: /sources/5etools/{category}/{name}.json`
- Pass basic structural validation (required sections present)
- **Not** contain unresolved `[NEEDS_VERIFICATION]` markers

### Validation Rules

- `content-file`: Must exist and be readable markdown
- `--setting`: If provided, must exist and contain required sections
- Content file must cite a source that exists in `/sources/5etools/`
- Content file must not have validation errors (broken CR calculations, missing ability scores, etc.)

---

## Output Contract

### Success Case

**Produces One File**:

**Flavored Content**: `{output-path}` (defaults to `{content-file}-flavored.md`)
- Original mechanical data preserved exactly (byte-for-byte match for stat values)
- Flavor sections added: Appearance, Behavior, Lair Description (for monsters)
- Setting citation added to frontmatter
- Tone-appropriate language applied per setting guidelines
- No mechanical values altered

**Console Output**:
```
[Flavor Agent] Reading content: vampire-lord.md
[Flavor Agent] Source citation: /sources/5etools/monsters/vampire.json
[Flavor Agent] Validating mechanical data... OK
[Flavor Agent] Reading setting: settings/gothic-horror.md
[Flavor Agent] Tone: dark, ominous, gothic
[Flavor Agent] Applying flavor to:
  - Appearance description
  - Behavior notes
  - Lair description
[Flavor Agent] Verifying mechanical data unchanged... OK
[Flavor Agent] Output written: vampire-lord-flavored.md
[Flavor Agent] Done! (3.2s)
```

---

## Error Cases

### Content File Not Found

**Trigger**: `content-file` path doesn't exist

**Output**:
```
[Flavor Agent] ERROR: Content file not found
[Flavor Agent] Path: vampire-lord.md
[Flavor Agent] Solution: Ensure file exists or provide correct path
```

**Exit Code**: 1 (file not found)

**Files Created**: None

---

### Source Citation Missing

**Trigger**: Content file lacks `Source:` citation

**Output**:
```
[Flavor Agent] ERROR: No source citation found in content file
[Flavor Agent] File: vampire-lord.md
[Flavor Agent] Required format: Source: /sources/5etools/{category}/{name}.json
[Flavor Agent] Solution: Add source citation or use /dnd.research to generate content
```

**Exit Code**: 2 (invalid content)

**Files Created**: None

---

### Source Cache Not Found

**Trigger**: Cited source doesn't exist in `/sources/5etools/`

**Output**:
```
[Flavor Agent] ERROR: Source cache file not found
[Flavor Agent] Cited source: /sources/5etools/monsters/vampire.json
[Flavor Agent] Content file: vampire-lord.md
[Flavor Agent] Solution: Run /dnd.research vampire to fetch and cache source data
```

**Exit Code**: 3 (missing dependency)

**Files Created**: None

---

### Mechanical Validation Errors

**Trigger**: Content file has validation errors (wrong CR, invalid ability modifiers, etc.)

**Output**:
```
[Flavor Agent] ERROR: Cannot apply flavor - content has mechanical errors
[Flavor Agent] File: vampire-lord.md
[Flavor Agent] Errors found:
  - Line 15: CR calculation incorrect (expected 13, found 12)
  - Line 23: Strength modifier incorrect (score 18 should be +4, found +3)
[Flavor Agent] Solution: Fix mechanical errors before applying flavor, or run /dnd.validate for full report
```

**Exit Code**: 4 (validation failure)

**Files Created**: None

---

### Setting Document Invalid

**Trigger**: `--setting` file exists but missing required sections

**Output**:
```
[Flavor Agent] ERROR: Invalid setting document
[Flavor Agent] File: settings/incomplete.md
[Flavor Agent] Missing required sections:
  - Tone Descriptors
  - Voice Guidelines
[Flavor Agent] Solution: Add missing sections per setting-template.md
```

**Exit Code**: 5 (invalid setting)

**Files Created**: None

---

### Content Policy Violation

**Trigger**: Flavor would violate setting's forbidden elements (excessive gore, etc.)

**Output**:
```
[Flavor Agent] ERROR: Content policy violation detected
[Flavor Agent] Setting: settings/family-friendly.md
[Flavor Agent] Violation: Vampire lore includes blood-drinking descriptions
[Flavor Agent] Forbidden element: Graphic violence (per setting document)
[Flavor Agent] Solution:
  - Use different setting document permitting darker themes
  - Manually create alternate flavor text avoiding forbidden elements
[Flavor Agent] Refusing to generate content to maintain compliance
```

**Exit Code**: 6 (policy violation)

**Files Created**: None

---

### Unresolved Verification Markers

**Trigger**: Content file contains `[NEEDS_VERIFICATION: ...]` markers

**Output**:
```
[Flavor Agent] ERROR: Content has unresolved verification markers
[Flavor Agent] File: vampire-lord.md
[Flavor Agent] Markers found:
  - Line 42: [NEEDS_VERIFICATION: Legendary actions count]
  - Line 58: [NEEDS_VERIFICATION: Spell save DC]
[Flavor Agent] Solution: Resolve verification items before applying flavor
```

**Exit Code**: 7 (incomplete content)

**Files Created**: None

---

## Preconditions

- `content-file` exists and is valid markdown
- Source citation in content file resolves to existing cache file
- Setting document (if provided) is valid per schema
- Content file passes mechanical validation
- No `[NEEDS_VERIFICATION]` markers in content file

---

## Postconditions

### Success
- Flavored content file exists at output path
- All mechanical values match source cache (verified via pre/post comparison)
- Flavor sections present (Appearance, Behavior, Lair/Environment)
- Setting citation included in output frontmatter
- Tone matches setting guidelines (manual verification required)

### Failure
- No output file created (or partial output cleaned up)
- Clear error message with remediation steps
- Non-zero exit code
- Original content file unchanged

---

## Mechanical Preservation Guarantee

**Contract**: Flavor agent MUST NOT alter any mechanical values from source cache.

**Preserved Fields (Monster Example)**:
- Armor Class (AC)
- Hit Points (HP) and formula
- Speed values
- Ability scores (STR, DEX, CON, INT, WIS, CHA)
- Ability modifiers
- Challenge Rating (CR)
- Proficiency bonus
- Skill bonuses
- Damage resistances/immunities/vulnerabilities
- Condition immunities
- Senses (darkvision, etc.)
- Languages
- Trait mechanics (numerical values, durations, ranges)
- Action mechanics (attack bonuses, damage dice, save DCs)
- Legendary action mechanics

**Added/Modified Fields**:
- Appearance description (new section)
- Behavior notes (new section)
- Lair description (new section)
- Trait/action flavor text (enhanced, but mechanics unchanged)
- Example: "Bite. Melee Weapon Attack: +9 to hit, reach 5 ft., one target. Hit: 8 (1d6 + 4) piercing damage plus 10 (3d6) necrotic damage."
  - Mechanics unchanged
  - Flavor added: "The vampire lunges with unholy hunger, sinking its fangs deep into the victim's throat."

---

## Tone Application Rules

### Gothic Horror Example (settings/gothic-horror.md)

**Voice Guidelines from Setting**:
- Use dark, ominous language
- Emphasize dread, decay, and supernatural menace
- Avoid campy or humorous descriptions

**Input** (neutral tone):
```markdown
## Appearance
A vampire is an undead creature that resembles its living form but with pale skin and red eyes.
```

**Output** (gothic tone applied):
```markdown
## Appearance
The vampire appears as it did in life, save for its corpse-pale flesh and eyes that burn with unholy crimson hunger. An aura of dread clings to it like a burial shroud, and the stench of the grave follows in its wake.
```

### Comedic Fantasy Example (settings/comedic-fantasy.md)

**Voice Guidelines from Setting**:
- Use humorous, whimsical language
- Emphasize absurdity and playfulness
- Avoid dark or scary descriptions

**Input** (neutral tone):
```markdown
## Appearance
A vampire is an undead creature that resembles its living form but with pale skin and red eyes.
```

**Output** (comedic tone applied):
```markdown
## Appearance
The vampire looks surprisingly spry for someone who's been dead for centuries, with complexion that suggests a severe vitamin D deficiency. Its eyes glow red like a low-battery indicator, and it dramatically swooshes its cape at every opportunity, even when there's no wind.
```

---

## Performance Guarantees

- **Read Operations**: <100ms (content file + setting file + source cache)
- **Validation**: <500ms (mechanical checks + schema validation)
- **Tone Application**: 1-3s (AI-based flavor generation, depends on content length)
- **Write Operation**: <50ms (output file write)
- **Total**: <5s for typical monster stat block

---

## Dependencies

### Input Files
- Content file with mechanical data and source citation
- Setting document (optional, defaults to neutral tone)
- Source cache file (referenced by content file citation)

### Validation Utilities
- Mechanical validator (CR calculator, ability modifier checker)
- Citation resolver (verifies source paths exist)
- Content policy validator (checks forbidden elements)

### Tone Application
- Setting tone parser (extracts voice guidelines)
- Flavor text generator (applies tone to descriptions)
- Cross-reference validator (ensures flavor doesn't contradict lore)

---

## Idempotency

**Guaranteed**: Running `/dnd.flavor vampire-lord.md --setting gothic-horror.md` multiple times produces identical output

**Conditions for Idempotency**:
- Same content file (unchanged between runs)
- Same setting file (unchanged between runs)
- Same source cache (unchanged hash)
- Deterministic flavor generation (no randomness, timestamps, or AI model variance)

**Implementation Note**: To ensure determinism, flavor text generation must be:
- Rule-based (template filling, not free-form AI generation)
- Seeded deterministically (no random number generation)
- Stable across AI model versions (use cached patterns, not model inference)

---

## Security

### Input Sanitization
- Content file paths validated (no path traversal)
- Setting file paths validated (no path traversal)
- Output paths restricted to project directory only

### Content Policy Enforcement
- Setting's forbidden elements checked before generation
- Generation refused if content violates policy (error exit)
- No automatic "toning down" - explicit failure ensures user awareness

### File System Safety
- Only reads existing files (no writes except output)
- Output writes are atomic (temp file + rename)
- No shell command execution

---

## Observable Behavior

### Logs
All operations logged with `[Flavor Agent]` prefix:
- Files read (content, setting, source cache)
- Validation results (mechanical checks, policy checks)
- Tone application progress (which sections flavored)
- Mechanical preservation verification
- Performance timing

### File Modification
- Original content file: never modified (read-only)
- Source cache: never modified (read-only)
- Setting document: never modified (read-only)
- Output file: created/overwritten (user-specified path)

### Validation Checkpoints
- Pre-flavor: mechanical validation of input content
- Post-flavor: verification that mechanical values unchanged
- Policy check: before generation, validates against setting constraints

---

## Testing Strategy

### Unit Tests (Vitest)
- Tone application: verify gothic/comedic/neutral variants produce expected flavor
- Mechanical preservation: verify all stat values unchanged after flavoring
- Policy violation: verify forbidden content triggers error
- Citation resolution: verify source cache correctly loaded

### Contract Tests
- Input validation: verify all error cases produce expected exit codes
- Output format: verify flavored content matches template structure
- Idempotency: run twice, compare outputs (must be identical)

### Integration Tests
- Full pipeline: `/dnd.research vampire` → `/dnd.flavor` → validate output
- Multiple settings: apply different tones to same content, verify variety
- Edge cases: missing sections, corrupted source cache, invalid citations

---

## Example Usage

### Basic Flavor (Neutral Tone)
```bash
/dnd.flavor vampire-lord.md
# Output: vampire-lord-flavored.md (neutral Player's Handbook tone)
```

### Gothic Horror Tone
```bash
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md
# Output: vampire-lord-flavored.md (dark, ominous descriptions)
```

### Custom Output Path
```bash
/dnd.flavor vampire-lord.md --setting settings/comedic-fantasy.md --output output/vampire-comedy.md
# Output: output/vampire-comedy.md (humorous descriptions)
```

### Pipeline Usage
```bash
# Step 1: Research
/dnd.research vampire

# Step 2: Generate base stat block (using cached data)
# [Assume /dnd.monster command creates vampire-lord.md from cache]

# Step 3: Apply flavor
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md

# Step 4: Validate (pre-commit hook simulation)
/dnd.validate vampire-lord-flavored.md
```

---

## Flavor Sections by Content Type

### Monster Stat Block
- **Appearance**: Physical description (size, features, colors, distinctive traits)
- **Behavior**: Personality, tactics, motivations, social behavior
- **Lair Description**: Environment, traps, minions, atmospheric details

### Spell Description
- **Casting Description**: Visual/auditory effects when cast
- **Effect Description**: How the magic manifests and feels
- **Flavor Examples**: In-world usage scenarios

### Magic Item
- **Appearance**: Physical description, craftsmanship, materials
- **History**: Legendary origins, famous wielders
- **Activation Flavor**: How it feels/looks when used

### Location
- **Atmosphere**: Sensory details (sights, sounds, smells)
- **History**: Background, previous inhabitants, events
- **Current State**: Condition, inhabitants, hazards

---

## Compatibility

- **Node.js**: 18.x or later
- **Windows**: Full support (file paths normalized)
- **Claude Code**: Requires SDK v1.0.0+ (slash command support)
- **Content Templates**: Compatible with all templates in `.specify/templates/`

---

## Change Log

| Version | Date | Changes |
|---------|------|----------|
| 1.0.0 | 2025-11-19 | Initial contract definition |
