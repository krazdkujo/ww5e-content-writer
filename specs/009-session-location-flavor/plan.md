# Implementation Plan: Session Location and Encounter Flavor

**Branch**: `009-session-location-flavor` | **Date**: 2025-11-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/009-session-location-flavor/spec.md`

## Summary

Enhance the existing `/dnd-session` command to generate rich location information and encounter-specific flavor text. The update adds:
1. Overall location overview with atmosphere and environmental features
2. Unique area names and descriptions for each encounter
3. Read-aloud flavor text (2-4 sentences, second person) for DM presentation
4. Creative, evocative names for creatures and NPCs (avoiding generic patterns)
5. Transition descriptions between sequential encounters

This extends the existing `SessionOutline` and `Encounter` models with new fields and updates the `sessionGenerator.ts` service to generate this content.

## Technical Context

**Language/Version**: TypeScript with Node.js 18+ (ES modules)
**Primary Dependencies**: Existing project dependencies (no new dependencies required) - readline/promises, fs, path
**Storage**: File-based output to `sessions/` directory (markdown files) or terminal display
**Testing**: Manual testing via command invocation, existing test patterns
**Target Platform**: Windows (development), cross-platform Node.js CLI
**Project Type**: Single project - CLI command
**Performance Goals**: Session generation completes within 30 seconds (existing requirement)
**Constraints**: Must maintain compatibility with existing session output format
**Scale/Scope**: Enhancement to single slash command, ~4 files modified, ~2 new models

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: Session design guide (`guides/session-design-guide.md`) is the source of truth for encounter structure. Location and flavor generation uses existing prompt context (no external sources required).
- [x] **II. Deterministic Subagent Orchestration**: This feature extends an existing command with additional generation steps. The generation pipeline remains deterministic (same prompt + parameters = same structural output).
- [x] **III. Hook-Enforced Quality Gates**: Existing validation applies. New content follows markdown formatting standards.
- [x] **IV. Template-Driven Content Structure**: Session output template extended with new sections (Location Overview, Flavor Text).
- [x] **V. Slash Commands as Single-Responsibility Agents**: `/dnd-session` remains a single-responsibility agent; this adds content richness to existing output, not new workflow steps.

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | - | - | - |

## Project Structure

### Documentation (this feature)

```text
specs/009-session-location-flavor/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── models/
│   ├── Encounter.ts           # Extend with location/flavor fields
│   ├── SessionOutline.ts      # Extend with LocationOverview
│   ├── LocationOverview.ts    # NEW: Location overview model
│   └── NamedEntity.ts         # NEW: Named entity model
├── services/
│   ├── sessionGenerator.ts    # Update to generate location/flavor
│   ├── locationGenerator.ts   # NEW: Location generation service
│   ├── flavorTextGenerator.ts # NEW: Flavor text generation service
│   └── nameGenerator.ts       # NEW: Creative naming service
├── commands/
│   └── session.ts             # Update output formatting
└── templates/
    └── session-output.ts      # Update markdown template

tests/
├── unit/
│   ├── locationGenerator.test.ts
│   ├── flavorTextGenerator.test.ts
│   └── nameGenerator.test.ts
└── integration/
    └── sessionWithFlavor.test.ts
```

**Structure Decision**: Single project structure. This feature adds new services under `src/services/` for location, flavor text, and naming generation, with corresponding model extensions.

## Complexity Tracking

> No violations - table not required.
