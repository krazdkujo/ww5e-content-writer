# Contract: `/dnd-npc` Command Interface

**Version**: 1.0.0
**Date**: 2025-11-20
**Feature**: 003-npc-slash-command

## Command Signature

```bash
/dnd-npc [--quick] [--party-size <n>] [--party-level <n>] [--cr <n>] [--name <name>] [--difficulty <diff>] [--type <type>] [--size <size>] [--alignment <align>] [--setting <setting>]
```

## Parameters

### Execution Mode

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `--quick` | flag | No | false | Skip interactive prompts; use defaults or error if required data missing |

### CR Specification (Mutually Exclusive)

| Parameter | Type | Required | Valid Range | Description |
|-----------|------|----------|-------------|-------------|
| `--party-level` | integer | Conditional* | 1-20 | Average party level for automatic CR calculation |
| `--party-size` | integer | No | 1-8 | Party size (default: 4) |
| `--difficulty` | enum | No | easy/medium/hard/deadly | Encounter difficulty (default: medium) |
| `--cr` | number | Conditional* | 0-30 | Direct CR specification (bypasses party calculation) |

*Conditional: Either `--party-level` OR `--cr` must be provided (not both)

### NPC Customization (Optional)

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `--name` | string | No | auto-generated | NPC display name |
| `--type` | string | No | humanoid | Creature type |
| `--size` | string | No | Medium | Size category |
| `--alignment` | string | No | neutral | Alignment |
| `--setting` | string | No | Generic D&D 5E | Campaign setting theme |

## Input Validation

### Pre-Conditions

**MUST PASS**:
1. Exactly one CR specification method provided (party-level XOR cr)
2. If `--party-level` provided, value in range [1, 20]
3. If `--party-size` provided, value in range [1, 8]
4. If `--cr` provided, value in range [0, 30]
5. If `--difficulty` provided, value in set {easy, medium, hard, deadly}
6. If `--quick` provided, sufficient data available (no prompts possible)

**VALIDATION ERRORS** (exit code 1):

| Condition | Error Message |
|-----------|---------------|
| Neither --party-level nor --cr provided (in --quick mode) | `ERROR: --quick mode requires either --party-level or --cr` |
| Both --party-level and --cr provided | `ERROR: Cannot provide both party information and direct CR` |
| --party-level out of range | `ERROR: Party level must be between 1 and 20` |
| --party-size out of range | `ERROR: Party size must be between 1 and 8` |
| --cr out of range | `ERROR: CR must be between 0 and 30` |
| --difficulty invalid | `ERROR: Difficulty must be: easy, medium, hard, or deadly` |

## Output Specification

### Success Output (exit code 0)

**Console Output Format**:

```
[NPC Generator] Starting NPC creation workflow...

[... generation logs ...]

==========================================================
NPC GENERATION COMPLETE
==========================================================

Name: {npc.name}
Type: {npc.type}
CR: {npc.challengeRating} ({npc.finalCR} actual)
HP: {npc.hitPoints}
AC: {npc.armorClass}
Size: {npc.size}
Alignment: {npc.alignment}

--- Files Created ---
Stat Block: {result.filePath}
Metadata: sources/enemies/{slug}/metadata.json
Latest: sources/enemies/{slug}/latest.md

--- Stats ---
Version: {result.version}
Generation Time: {result.metadata.generationTimeMs}ms
Balance Warnings: {result.metadata.warningCount}

[IF warningCount > 0]
NOTE: Balance warnings are embedded in the stat block as HTML comments.
      Review the markdown file for details.
[END IF]

--- CR Breakdown ---
Target CR: {result.challengeRating.targetCR}
Final CR: {result.challengeRating.finalCR}
Defensive CR: {result.challengeRating.defensiveCR} (HP: {effectiveHP}, AC: {armorClass})
Offensive CR: {result.challengeRating.offensiveCR} (DPR: {damagePerRound}, Attack: {attackBonus})
Variance: {result.challengeRating.variance}

[IF |variance| > 0.5]
WARNING: CR variance exceeds 0.5. Consider adjusting abilities for better balance.
[END IF]

--- Quick Actions ---
View NPC: cat "{result.filePath}"
Edit NPC: code "{result.filePath}"
View All Versions: ls sources/enemies/{slug}/

==========================================================
[NPC Generator] Done! ({elapsedSeconds}s)
==========================================================
```

**File Outputs**:

| File | Location | Format | Purpose |
|------|----------|--------|---------|
| Stat block | `sources/enemies/{slug}/v{version}.md` | Markdown | Complete D&D 5E stat block |
| Metadata | `sources/enemies/{slug}/metadata.json` | JSON | Version history and generation params |
| Latest symlink | `sources/enemies/{slug}/latest.md` | Symlink/copy | Points to latest version |

### Failure Output (exit code > 0)

| Exit Code | Scenario | Message Format |
|-----------|----------|----------------|
| 1 | Validation error | `[NPC Generator] ERROR: {validation message}` + usage hint |
| 2 | File system error | `[NPC Generator] ERROR: Cannot create directory: {reason}` |
| 3 | Generation failure | `[NPC Generator] ERROR: Generation failed: {reason}` |
| 99 | Unexpected error | `[NPC Generator] UNEXPECTED ERROR: {message}` + stack trace |

## Interactive Mode Behavior

### Mode Selection Flow

**When no CR specification provided**:

```
[NPC Generator] How would you like to specify the NPC's challenge rating?

Options:
  A) Party-based (calculate CR from party size/level/difficulty)
  B) Direct CR (specify exact CR value)

Choice [A/B]:
```

**Path A: Party-Based**

```
Question 1: What is the average party level? [1-20]
Party level: ▊

Question 2: How many players in the party? (default: 4)
Party size [1-8]: ▊

Question 3: What encounter difficulty? (default: medium)
Difficulty [easy/medium/hard/deadly]: ▊
```

**Path B: Direct CR**

```
Question 1: What Challenge Rating should the NPC be?
CR [0-30]: ▊
```

### Customization Questions (Both Paths)

```
--- NPC Customization (Optional) ---

Question: What should the NPC be named? (leave blank for auto-generated name)
NPC name: ▊

Question: What type of creature? (default: humanoid)
Creature type: ▊

Question: What size? (default: Medium)
Size [Tiny/Small/Medium/Large/Huge/Gargantuan]: ▊

Question: What alignment? (leave blank for neutral)
Alignment: ▊

Question: Campaign setting theme? (leave blank for generic D&D)
Setting: ▊
```

**Default Behavior**:
- Empty input (press Enter) → use default value
- Invalid input → re-prompt with error message
- Ctrl+C → abort with exit code 130

## Integration Contract

### Upstream Dependencies

**This command depends on**:

| Service/Module | Function | Contract |
|----------------|----------|----------|
| `EnemyGeneratorAgent` | `generate(input: GenerateEnemyInput)` | Returns `GenerateEnemyOutput` with stat block and metadata |
| `versionHistory.ts` | `saveEnemy(...)` | Handles atomic file writes, versioning, and metadata updates |
| `fileStorage.ts` | Directory creation | Ensures atomic operations and cleanup |

**Input Format** (to `EnemyGeneratorAgent`):

```typescript
{
  partyProfile?: {
    size: number,
    averageLevel: number,
    difficulty: "easy" | "medium" | "hard" | "deadly"
  },
  targetCR?: number,
  template?: {
    name?: string,
    creatureType?: string,
    size?: string,
    alignment?: string,
    campaignSetting?: string
  }
}
```

**Output Format** (from `EnemyGeneratorAgent`):

```typescript
{
  statBlock: EnemyStatBlock,
  filePath: string,
  version: number,
  slug: string,
  challengeRating: ChallengeRating,
  metadata: {
    generationTimeMs: number,
    warningCount: number
  }
}
```

### Downstream Consumers

None - this is a terminal command (produces files, no programmatic consumers)

## Performance Contract

| Metric | Target | Measurement |
|--------|--------|-------------|
| Total execution time | < 30 seconds | SC-001 |
| Generation accuracy | 95% within 1 CR of target | SC-002 |
| File cleanup success | 100% no temp files | SC-004 |

## Error Handling Contract

**The command MUST**:
1. Validate all inputs before invoking `EnemyGeneratorAgent`
2. Display user-friendly error messages with actionable guidance
3. Exit with appropriate codes (1 for user errors, 99 for bugs)
4. Clean up partial state on failure (best-effort)

**The command MUST NOT**:
1. Pass invalid data to downstream services
2. Leave orphaned temp files (unless file system failure)
3. Swallow errors silently (all failures logged to stderr)

## Backward Compatibility

**Initial version (1.0.0)** - no compatibility concerns

**Future changes**:
- Adding new optional parameters: PATCH version bump
- Changing output format: MINOR version bump
- Changing required parameters or exit codes: MAJOR version bump

## Testing Contract

### Required Test Coverage

| Test Type | Coverage Requirement |
|-----------|---------------------|
| Quick mode with party | Verify CR calculation and file output |
| Quick mode with direct CR | Verify CR respected and party skipped |
| Interactive mode (party path) | Mock stdin, verify prompts and generation |
| Interactive mode (CR path) | Mock stdin, verify CR-only workflow |
| Slug disambiguation | Verify unique slugs generated on collision |
| Validation errors | Verify all error conditions and exit codes |
| File output structure | Verify directory, metadata, and markdown structure |

**Test Location**: `tests/integration/dnd-npcCommand.test.ts`

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-11-20 | Initial contract definition |
