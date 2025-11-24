# Implementation Plan: NPC Flavor Integration

**Branch**: `006-npc-flavor-integration` | **Date**: 2025-11-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/006-npc-flavor-integration/spec.md`

## Summary

This feature integrates automatic flavor text generation directly into the `/dnd-npc` command, eliminating the need for separate flavor generation commands. The system will generate appearance, behavior, and personality sections automatically, support custom abilities and flavor through new command-line parameters, and allow regeneration with modified flavor while preserving mechanics.

## Technical Context

**Language/Version**: TypeScript with Node.js 18+ (ES modules)
**Primary Dependencies**: Existing project dependencies (Zod for validation, proper-lockfile for atomic writes, Playwright for 5e.tools fetching)
**Storage**: File-based in `sources/enemies/{slug}/` with version tracking (v1.md, v2.md, etc.) and metadata.json files
**Testing**: Vitest for unit and integration tests
**Target Platform**: Node.js CLI environment (Windows primary, cross-platform support)
**Project Type**: Single project (CLI tool with deterministic agents)
**Performance Goals**: Complete NPC generation (mechanics + flavor) in under 60 seconds, flavor generation adds no more than 5 seconds to current workflow
**Constraints**:
- Flavor must preserve mechanical accuracy (no stat alterations)
- Custom abilities must integrate coherently with auto-generated flavor
- Setting tone must be applied consistently across all flavor sections
**Scale/Scope**:
- Extends existing EnemyGeneratorAgent with flavor capabilities
- Adds 3-4 new command parameters (--abilities, --flavor, --appearance, --regenerate)
- Integrates with existing flavor generation system (tone-applicator.ts)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: No new external sources required. Uses existing 5e.tools cache and template system. Custom abilities provided by user are treated as ephemeral input (not cached sources).
- [x] **II. Deterministic Subagent Orchestration**: Extends EnemyGeneratorAgent with flavor generation step. Clear I/O contract: input includes custom abilities/flavor, output includes both mechanics and flavor in single file.
- [x] **III. Hook-Enforced Quality Gates**: Leverages existing CR validation and stat block validation. Adds validation for flavor-mechanics consistency (custom abilities mentioned in flavor must exist in stat block).
- [x] **IV. Template-Driven Content Structure**: Extends existing NPC markdown template to include flavor sections (appearance, behavior, personality) above stat block.
- [x] **V. Slash Commands as Single-Responsibility Agents**: `/dnd-npc` command responsibility expands to include flavor generation, but remains single-responsibility (generate complete NPC). Separation maintained: mechanics generation → flavor application → file write.

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | N/A | N/A | N/A |

## Project Structure

### Documentation (this feature)

```text
specs/006-npc-flavor-integration/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── flavor-generator-interface.md
│   ├── custom-ability-schema.md
│   └── npc-output-format.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
# Single project structure
src/
├── models/
│   ├── CustomAbility.ts          # NEW: Model for user-specified abilities
│   ├── FlavorElements.ts         # NEW: Model for flavor sections
│   └── EnemyStatBlock.ts         # MODIFIED: Add flavor sections
├── services/
│   ├── flavorGenerator.ts        # NEW: Orchestrates flavor generation
│   ├── customAbilityIntegrator.ts # NEW: Integrates custom abilities into stat blocks
│   └── versionHistory.ts         # MODIFIED: Save flavor metadata
├── flavor/
│   ├── tone-applicator.ts        # MODIFIED: Support custom ability hints
│   └── flavor-validator.ts       # NEW: Validate flavor-mechanics consistency
├── commands/
│   └── npc.ts                    # MODIFIED: Add flavor parameters, invoke flavor generation
├── utils/
│   └── markdownFormatter.ts      # MODIFIED: Format flavor sections in output

tests/
├── unit/
│   ├── flavorGenerator.test.ts
│   ├── customAbilityIntegrator.test.ts
│   └── flavorValidator.test.ts
└── integration/
    └── npcFlavorIntegration.test.ts
```

**Structure Decision**: Uses existing single-project structure. Flavor generation is an extension of the NPC generation pipeline, not a separate subsystem. New files are organized alongside existing models, services, and commands.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

N/A - No constitution violations

## Phase 0: Outline & Research

### Research Questions

1. **Custom Ability Integration**: How should custom abilities specified via `--abilities` be parsed and validated against D&D 5E rules?
   - **Decision**: Use natural language parsing with Zod schema validation. Accept free-form text, extract structured ability data (name, type, save DC, damage).
   - **Rationale**: User experience prioritized over strict structure. DMs should provide abilities naturally ("fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage") rather than JSON.
   - **Alternatives considered**: JSON input (rejected - too technical for DMs), interactive prompts (rejected - conflicts with --quick mode)

2. **Flavor-Mechanics Consistency**: How should the system ensure custom abilities are referenced in flavor text?
   - **Decision**: Flavor generator receives custom ability list as input. Tone applicator modifies appearance/behavior to mention abilities ("smoke curling from nostrils" for fire breath).
   - **Rationale**: Coherent NPCs require flavor that explains mechanics. Validation hook checks flavor mentions ability keywords.
   - **Alternatives considered**: Manual user review only (rejected - doesn't scale), AI-generated reminders (rejected - too verbose)

3. **Setting Tone Application**: Should setting tone apply to custom flavor provided via `--flavor` or only auto-generated sections?
   - **Decision**: Setting tone applies only to auto-generated sections. Custom flavor provided via `--flavor` is used verbatim.
   - **Rationale**: User-provided text is authoritative. Applying tone transformations would violate user intent.
   - **Alternatives considered**: Tone applies to all (rejected - removes user control), prompt user to confirm (rejected - interrupts workflow)

4. **Regeneration Mechanics**: How should `--regenerate` preserve mechanics while changing flavor?
   - **Decision**: Load existing version's metadata.json, extract mechanical parameters (CR, HP, AC, ability scores), regenerate stat block with same seeds, apply new flavor.
   - **Rationale**: Deterministic generation ensures identical mechanics given same inputs. Metadata tracks original generation parameters.
   - **Alternatives considered**: Direct stat block copying (rejected - doesn't handle CR recalculation), manual parameter extraction (rejected - error-prone)

5. **Performance Optimization**: How to keep flavor generation under 5 second target?
   - **Decision**: Flavor generation is synchronous, template-based with minimal computation. No external API calls, no AI generation (uses existing tone-applicator patterns).
   - **Rationale**: Tone application is pattern matching and text substitution. No complex NLP required.
   - **Alternatives considered**: Caching flavor patterns (rejected - premature optimization), parallel flavor generation (rejected - adds complexity)

### Technology Best Practices

1. **TypeScript Type Safety**:
   - Use discriminated unions for ability types (attack, spell, trait)
   - Zod schemas for runtime validation of custom ability parsing
   - Strict null checks for optional flavor parameters

2. **File System Operations**:
   - Continue using proper-lockfile for atomic writes
   - Validate file exists before regeneration with `--regenerate`
   - Use existing version history conventions (v1.md, v2.md)

3. **Error Handling**:
   - Clear error messages for custom ability parsing failures
   - Validation warnings for flavor-mechanics inconsistencies (non-blocking)
   - Balance warnings for custom abilities causing CR variance

4. **Testing Strategy**:
   - Unit tests for custom ability parsing edge cases
   - Integration tests for full NPC generation with flavor
   - Snapshot tests for markdown output format stability

## Phase 1: Design & Contracts

### Data Models

See [data-model.md](./data-model.md) for complete entity definitions.

**Key Entities**:
- `CustomAbility`: Represents user-specified abilities with natural language parsing
- `FlavorElements`: Container for appearance, behavior, personality sections
- `FlavorGenerationContext`: Input to flavor generator including custom abilities, setting, mechanical parameters

### API Contracts

See [contracts/](./contracts/) for detailed interface specifications.

**Key Interfaces**:
1. `FlavorGenerator.generate()`: Takes stat block + custom abilities + setting → returns FlavorElements
2. `CustomAbilityIntegrator.parse()`: Takes natural language string → returns structured CustomAbility[]
3. `CustomAbilityIntegrator.applyToStatBlock()`: Takes stat block + custom abilities → returns enhanced stat block
4. `FlavorValidator.validate()`: Takes stat block + flavor elements → returns validation warnings

### Command Interface Changes

```bash
# New parameters for /dnd-npc command
--abilities <string>       # Custom abilities (natural language)
--flavor <string>          # Custom narrative elements
--appearance <string>      # Custom physical description
--setting <path>           # Setting document for tone
--regenerate               # Regenerate existing NPC
--keep-mechanics           # Preserve mechanics during regeneration (use with --regenerate)
```

### Quickstart Guide

See [quickstart.md](./quickstart.md) for user-facing documentation.

## Phase 2: Task Breakdown

*Task generation is handled by `/speckit.tasks` command - NOT generated here*

## Implementation Notes

### Integration Points

1. **EnemyGeneratorAgent Extension**:
   - After stat block generation (step 2), invoke FlavorGenerator
   - Pass custom abilities to flavor generator
   - Merge flavor elements into stat block before saving

2. **NPC Command Enhancement**:
   - Parse new CLI parameters (--abilities, --flavor, --appearance, --setting)
   - Validate custom abilities before passing to generator
   - Handle --regenerate by loading metadata and preserving parameters

3. **Markdown Output Format**:
   ```markdown
   # [NPC Name]

   *[Size] [Type], [Alignment]*

   ## Appearance

   [Auto-generated or custom appearance text]

   ## Behavior

   [Auto-generated behavior incorporating custom abilities]

   ## Personality

   [Custom flavor or auto-generated personality]

   ---

   ## Stat Block

   [Existing stat block format]
   ```

### Validation Strategy

1. **Custom Ability Parsing**:
   - Extract ability name, type (action, trait, legendary action)
   - Parse save DCs, damage dice, ranges from natural language
   - Warn if parsing fails, provide correction suggestions

2. **Flavor-Mechanics Consistency**:
   - Check that custom abilities in stat block are mentioned in flavor
   - Verify flavor doesn't contradict mechanical parameters (e.g., "towering giant" for Small creature)
   - Non-blocking warnings, allow user to override

3. **CR Validation**:
   - Existing CR validation continues
   - Custom abilities factor into CR calculation
   - Warn if CR variance exceeds threshold (existing behavior)

### Performance Targets

- Flavor generation: < 5 seconds
- Custom ability parsing: < 1 second
- Total NPC generation with flavor: < 60 seconds (existing 55s + 5s flavor)

### Backward Compatibility

- Existing `/dnd-npc` commands without new parameters work unchanged
- NPCs generated without flavor can be regenerated with `--regenerate --flavor "..."`
- Existing test suite passes without modification
