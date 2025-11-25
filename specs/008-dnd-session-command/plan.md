# Implementation Plan: D&D Session Command

**Branch**: `008-dnd-session-command` | **Date**: 2025-11-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/008-dnd-session-command/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Create a `/dnd-session` slash command that generates structured D&D 5E session outlines from natural language prompts. The command uses `guides/session-design-guide.md` as its design source of truth, applying best practices for encounter variety, pacing, resource management, and intensity curves. Supports optional parameters for party size, level, session duration, and focus type.

## Technical Context

**Language/Version**: TypeScript with Node.js 18+ (ES modules)
**Primary Dependencies**: Existing project dependencies (no new dependencies required) - readline/promises, fs, path
**Storage**: File-based output to `sessions/` directory (markdown files) or terminal display
**Testing**: Manual testing via slash command invocation
**Target Platform**: Windows (Claude Code CLI environment)
**Project Type**: Single project (CLI slash command)
**Performance Goals**: Session generation completes within 30 seconds
**Constraints**: Must read session-design-guide.md as source of truth; must follow /dnd- prefix convention
**Scale/Scope**: Single-session generation (not campaigns); outputs 1 markdown file per invocation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: Session design guide at `guides/session-design-guide.md` is the authoritative source; no external web fetching required
- [x] **II. Deterministic Subagent Orchestration**: Command follows single-responsibility pattern; input parameters + guide content produce deterministic output
- [x] **III. Hook-Enforced Quality Gates**: Validation will verify timing estimates sum correctly, CR/DC values match level tables
- [x] **IV. Template-Driven Content Structure**: Session output will follow structured markdown template with required sections
- [x] **V. Slash Commands as Single-Responsibility Agents**: `/dnd-session` is single-purpose; does not overlap with `/dnd-npc` or `/dnd-research`

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | N/A | N/A | N/A |

## Project Structure

### Documentation (this feature)

```text
specs/008-dnd-session-command/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── commands/
│   └── session.ts          # NEW: Main command entry point
├── models/
│   ├── SessionOutline.ts   # NEW: Session outline data model
│   ├── Encounter.ts        # NEW: Encounter data model
│   └── SessionParameters.ts # NEW: Session parameters model
├── services/
│   ├── sessionGenerator.ts # NEW: Session generation logic
│   ├── encounterBuilder.ts # NEW: Encounter construction
│   ├── pacingCalculator.ts # NEW: Timing and intensity calculations
│   └── guideParser.ts      # NEW: Parse session-design-guide.md tables
└── templates/
    └── session-template.md # NEW: Output template for sessions

.claude/commands/
└── dnd-session.md          # NEW: Slash command definition

sessions/                   # NEW: Output directory for generated sessions
└── [generated-session].md
```

**Structure Decision**: Single project extending existing `src/` structure. New files follow established patterns from `/dnd-npc` implementation. Session output stored in new `sessions/` directory (parallel to `sources/enemies/` for NPCs).

## Complexity Tracking

> No complexity violations - Constitution Check passed with no violations.
