# Implementation Plan: Session Output Structure

**Branch**: `010-session-output-structure` | **Date**: 2025-11-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/010-session-output-structure/spec.md`

## Summary

Extend the `/dnd-session` command to output generated sessions into organized subfolders within `sessions/`. Each session folder contains: `session.md` (main document), `enemies/` subfolder with stat blocks for all combat enemies, `dm-notes.md` with DM-only setting information, and `README.md` as an index. Uses existing `/dnd-npc` workflow for generating custom stat blocks when cached data is insufficient.

## Technical Context

**Language/Version**: TypeScript with Node.js 18+ (ES modules)
**Primary Dependencies**: readline/promises, fs, path (existing dependencies - no new dependencies required)
**Storage**: File-based in `sessions/{session-slug}/` directory structure
**Testing**: Manual validation via command execution (existing pattern)
**Target Platform**: Windows/Linux/macOS (Node.js CLI)
**Project Type**: Single project (CLI tool)
**Performance Goals**: Session folder generation < 5 seconds
**Constraints**: Filesystem-safe naming (no special characters), max 50 char folder names
**Scale/Scope**: Single-session generation, outputs ~4-10 files per session

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: Enemy stat blocks sourced from `/sources/5etools/` cache or generated via `/dnd-npc` workflow
- [x] **II. Deterministic Subagent Orchestration**: Session generation follows deterministic pipeline (theme detection -> encounter building -> output formatting); NPC generation invokes existing EnemyGeneratorAgent
- [x] **III. Hook-Enforced Quality Gates**: Output files follow markdown templates; stat blocks validated by existing CR calculation system
- [x] **IV. Template-Driven Content Structure**: DM notes follow structured template with required sections; session output uses established markdown format
- [x] **V. Slash Commands as Single-Responsibility Agents**: `/dnd-session` handles session generation; defers stat block creation to `/dnd-npc` workflow via EnemyGeneratorAgent

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | N/A | N/A | N/A |

## Project Structure

### Documentation (this feature)

```text
specs/010-session-output-structure/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── cli-contract.md  # Updated CLI contract
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── models/
│   ├── SessionFolder.ts       # NEW: Session folder structure model
│   └── DMNotesDocument.ts     # NEW: DM notes document model
├── services/
│   ├── sessionOutputWriter.ts # NEW: Orchestrates folder creation and file output
│   ├── statBlockResolver.ts   # NEW: Resolves stat blocks from cache or NPC generation
│   ├── dmNotesGenerator.ts    # NEW: Generates DM notes document content
│   └── sessionGenerator.ts    # MODIFIED: Integrate with sessionOutputWriter
├── commands/
│   └── session.ts             # MODIFIED: Support folder output mode
└── utils/
    └── slugGenerator.ts       # NEW: Generate filesystem-safe slugs from prompts

sessions/                      # Output directory (created at runtime)
├── {session-slug}/
│   ├── README.md              # Session index
│   ├── session.md             # Main session document
│   ├── dm-notes.md            # DM-only notes
│   └── enemies/               # Enemy stat blocks (if combat encounters exist)
│       ├── {enemy-slug}.md
│       └── ...
```

**Structure Decision**: Single project structure. New services and models integrate with existing session generation pipeline. Output folder structure created dynamically under `sessions/` directory.

## Complexity Tracking

> No violations - table omitted

---

## Phase 0: Research Summary

See [research.md](./research.md) for detailed findings.

### Key Decisions

1. **Stat Block Resolution Strategy**: Check `sources/5etools/monsters/` cache first, invoke `EnemyGeneratorAgent.generate()` for missing entries
2. **Slug Generation**: Use same pattern as NPC command (`slugGenerator.ts` extracted from `npc.ts:67-82`)
3. **DM Notes Content**: Consolidate from `SessionOutline.dmNotes`, `LocationOverview`, and `Encounter.namedEntities`
4. **File Output Coordination**: New `sessionOutputWriter.ts` service orchestrates all file writes

## Phase 1: Design Artifacts

### Data Model

See [data-model.md](./data-model.md) for complete entity definitions.

### Contracts

See [contracts/cli-contract.md](./contracts/cli-contract.md) for updated CLI interface.

### Quickstart

See [quickstart.md](./quickstart.md) for implementation guide.
