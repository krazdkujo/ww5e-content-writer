# Implementation Plan: Enemy Generator Agent

**Branch**: `002-enemy-generator` | **Date**: 2025-11-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-enemy-generator/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

The Enemy Generator Agent creates balanced D&D 5E enemies using Challenge Rating (CR) calculation formulas from the Dungeon Master's Guide. The agent accepts party parameters and optional templates with theme details, custom abilities, and notes. When no template is provided, it references a default theme document from the project settings. Generated enemies are output as markdown stat blocks and saved with version history in a dedicated sources subfolder. The agent incorporates custom abilities as-written with balance warnings, allowing DMs to make final decisions about mechanical validity.

## Technical Context

**Language/Version**: JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment
**Primary Dependencies**: Claude Code Agent SDK (swarm orchestration), Playwright (web automation for 5e.tools fetching), file-system operations (caching and version history)
**Storage**: File-based storage in `sources/enemies/` with version history tracking, project settings in JSON/YAML
**Testing**: Jest for unit tests, contract testing for agent I/O validation
**Target Platform**: Claude Code CLI environment (cross-platform: Windows/macOS/Linux)
**Project Type**: Single project (agent-based content generation system)
**Performance Goals**: Generate complete stat blocks in under 30 seconds, CR calculations accurate within ±0.5
**Constraints**: Must reference 5e.tools data cached locally, deterministic generation for reproducibility, version history must not exceed 50 versions per enemy (auto-cleanup)
**Scale/Scope**: Support CR 0-30+ enemies, 1-8 player parties, levels 1-20, unlimited enemy storage with version management

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: DMG CR calculation tables will be cached from 5e.tools in `/sources/5etools/rules/`, default theme document in project settings
- [x] **II. Deterministic Subagent Orchestration**: Enemy generator agent has explicit input contract (party params, template, settings) and output contract (markdown stat block + metadata)
- [x] **III. Hook-Enforced Quality Gates**: CR calculation validation, stat block structure validation, citation validation for source references
- [x] **IV. Template-Driven Content Structure**: Enemy stat blocks follow D&D 5E markdown template structure, validation markers for balance warnings
- [x] **V. Slash Commands as Single-Responsibility Agents**: Enemy generator agent has single responsibility: generate balanced stat blocks from inputs

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | N/A | N/A | N/A |

## Project Structure

### Documentation (this feature)

```text
specs/002-enemy-generator/
├── spec.md              # Feature specification
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── enemy-generator-input.schema.json
│   ├── enemy-generator-output.schema.json
│   └── version-history.schema.json
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── agents/
│   └── enemyGenerator.ts         # Main enemy generator agent
├── models/
│   ├── EnemyStatBlock.ts          # Enemy stat block data structure
│   ├── PartyProfile.ts            # Party parameters model
│   ├── EnemyTemplate.ts           # Optional template model
│   └── ChallengeRating.ts         # CR calculation model
├── services/
│   ├── crCalculator.ts            # DMG CR formula implementation
│   ├── themeResolver.ts           # Template + settings resolution
│   ├── statBlockGenerator.ts     # Markdown stat block generation
│   ├── versionHistory.ts          # Version tracking and storage
│   └── balanceValidator.ts        # Balance warning generation
├── utils/
│   ├── markdownFormatter.ts       # D&D 5E stat block formatting
│   ├── fileStorage.ts             # sources/ directory operations
│   └── citations.ts               # 5e.tools reference handling
└── config/
    └── settingsLoader.ts          # Load default theme from settings

sources/
├── 5etools/
│   └── rules/
│       ├── cr-tables.json         # DMG CR calculation tables
│       └── cr-tables.meta.json    # Fetch metadata
└── enemies/
    ├── [enemy-name]/
    │   ├── v1.md                  # Version 1 stat block
    │   ├── v2.md                  # Version 2 stat block
    │   ├── latest.md              # Symlink to latest version
    │   └── metadata.json          # Generation metadata + version index
    └── ...

tests/
├── contract/
│   ├── enemyGenerator.contract.test.ts    # Agent I/O contract validation
│   └── versionHistory.contract.test.ts    # Version storage contract
├── integration/
│   ├── enemyGeneration.test.ts            # End-to-end generation tests
│   └── crCalculation.test.ts              # CR accuracy validation
└── unit/
    ├── crCalculator.test.ts               # CR formula unit tests
    ├── statBlockGenerator.test.ts         # Markdown generation tests
    └── themeResolver.test.ts              # Template resolution tests
```

**Structure Decision**: Single project structure selected. This is an agent-based content generation system that extends the existing Claude Code agent architecture (001-deterministic-agents). The enemy generator agent is a specialized subagent that follows the same pattern as other content generation agents in the system. All source code lives in `src/` with clear separation between agent logic, domain models, services, and utilities. Version history storage uses file-based approach in `sources/enemies/` to align with Constitution Principle I (Source Truth Authority).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations detected. All principles satisfied by the feature design.
