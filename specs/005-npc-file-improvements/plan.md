# Implementation Plan: Enhanced NPC File Naming and CR Documentation

**Branch**: `005-npc-file-improvements` | **Date**: 2025-11-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-npc-file-improvements/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Improve NPC file discoverability and CR transparency by renaming version files from "v1.md" to "{slug}-v1.md" pattern, renaming "latest.md" to "{slug}-latest.md", and generating CR documentation files ("{slug}-v1-cr.md") that explain challenge rating assignments with structured sections covering calculation method, input parameters, reference creatures, and ability contributions (including custom ability source details).

## Technical Context

**Language/Version**: TypeScript with Node.js 18+ (ES modules)
**Primary Dependencies**: Node.js fs module, Playwright (for 5e.tools research), Zod (validation), proper-lockfile (atomic writes)
**Storage**: File-based in `sources/enemies/{slug}/` with metadata.json tracking
**Testing**: Vitest (unit and integration tests)
**Target Platform**: Node.js 18+ on Windows (primary) and cross-platform compatible
**Project Type**: Single project (TypeScript with `src/` structure)
**Performance Goals**: CR documentation generation within 5 seconds of NPC creation
**Constraints**: 100% backward compatibility during migration (both old and new files coexist temporarily)
**Scale/Scope**: Modifies core file naming in `src/services/versionHistory.ts`, adds CR documentation generation service, updates metadata schema

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: CR documentation will reference cached 5e.tools data for reference creatures and abilities
- [x] **II. Deterministic Subagent Orchestration**: File generation is deterministic; same inputs produce identical outputs
- [x] **III. Hook-Enforced Quality Gates**: CR documentation structure can be validated via hooks for required sections
- [x] **IV. Template-Driven Content Structure**: CR documentation follows structured template (Summary, Input Parameters, Reference Creatures, Ability Breakdown)
- [x] **V. Slash Commands as Single-Responsibility Agents**: `/dnd-npc` command extended with CR documentation generation (single responsibility maintained)

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | N/A | N/A | N/A |

## Project Structure

### Documentation (this feature)

```text
specs/005-npc-file-improvements/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── npc-command-interface.md  # Updated command interface with new file naming
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── models/
│   ├── EnemyStatBlock.ts       # Existing (no changes)
│   ├── EnemyMetadata.ts        # MODIFIED: Add CR documentation file tracking
│   └── CRDocumentation.ts      # NEW: CR documentation data model
├── services/
│   ├── versionHistory.ts       # MODIFIED: Update getVersionPath() to use {slug}-v{n}.md pattern
│   │                           #          Update getLatestPath() to use {slug}-latest.md pattern
│   │                           #          Add migration logic for old latest.md files
│   └── crDocumentation.ts      # NEW: CR documentation generation service
├── utils/
│   ├── fileStorage.ts          # Existing (no changes to core functions)
│   └── markdownFormatter.ts    # MODIFIED: Add CR documentation markdown formatting
└── commands/
    └── npc.ts                  # MODIFIED: Trigger CR documentation generation after NPC creation

tests/
├── unit/
│   ├── versionHistory.test.ts # MODIFIED: Update tests for new file naming
│   ├── crDocumentation.test.ts # NEW: CR documentation service tests
│   └── markdownFormatter.test.ts # MODIFIED: Add CR documentation format tests
└── integration/
    └── npcCommand.test.ts      # MODIFIED: Verify new files created with correct names

sources/enemies/
└── {slug}/
    ├── {slug}-v1.md            # NEW naming pattern (was v1.md)
    ├── {slug}-v2.md            # NEW naming pattern (was v2.md)
    ├── {slug}-v1-cr.md         # NEW: CR documentation for v1
    ├── {slug}-v2-cr.md         # NEW: CR documentation for v2
    ├── {slug}-latest.md        # NEW naming pattern (was latest.md)
    ├── latest.md               # DEPRECATED: Kept during migration, removed after
    └── metadata.json           # MODIFIED: Track CR documentation files, deprecation status
```

**Structure Decision**: Single project structure with TypeScript. All changes localized to `src/services/` (versionHistory.ts modified, crDocumentation.ts added), `src/models/` (EnemyMetadata.ts modified, CRDocumentation.ts added), and `src/utils/markdownFormatter.ts` (extended). The file naming changes are backward-compatible with gradual migration.

## Complexity Tracking

No violations - all changes comply with constitution principles. The feature extends existing deterministic file generation with structured CR documentation templates.

---

## Phase 0: Research (Completed)

**Output**: [research.md](./research.md)

**Key Decisions**:
- CR calculation follows DMG pages 273-283 (defensive CR + offensive CR / 2)
- Reference creatures: 2-3 per CR, diverse roles (offensive/defensive/balanced)
- Custom ability format: Source-Modification-Impact structure
- File naming: `{slug}-v{number}.md` pattern (self-documenting, searchable)
- Migration: Three-phase Expand-Migrate-Contract pattern (no breaking changes)

---

## Phase 1: Design & Contracts (Completed)

**Outputs**:
- [data-model.md](./data-model.md) - Complete data structures with Zod schemas
- [contracts/npc-command-interface.md](./contracts/npc-command-interface.md) - Updated command interface
- [quickstart.md](./quickstart.md) - Developer implementation guide

**Key Artifacts**:
- `CRDocumentation` model with party-based and direct-CR parameters
- `CustomAbilityDetails` for spell/ability modifications
- `EnemyMetadata` extensions for migration tracking
- Structured CR documentation markdown template with required sections
- Migration logic for legacy `latest.md` files

**Constitution Re-Check**: All principles verified ✓
- Source truth: CR docs reference 5e.tools data
- Deterministic: Same inputs → identical outputs
- Quality gates: CR doc structure validatable
- Template-driven: Structured markdown sections
- Single responsibility: `/dnd-npc` maintains focus

---

## Next Steps

1. Run `/speckit.tasks` to generate implementation tasks
2. Implement core changes:
   - Update `versionHistory.ts` path functions
   - Create `CRDocumentation.ts` model
   - Implement `crDocumentation.ts` service
   - Extend `markdownFormatter.ts`
   - Update `npc.ts` command integration
3. Write tests (unit + integration)
4. Manual testing with migration scenarios
5. Review and merge

---

## Success Metrics

From spec.md success criteria:

- **SC-001**: 100% of new NPCs use `{slug}-v{number}.md` naming
- **SC-002**: CR docs created within 5 seconds
- **SC-003**: CR docs include all required sections (100%)
- **SC-005**: DMs understand CR reasoning within 30 seconds
- **SC-007**: Reference creatures present in 90% of generations

