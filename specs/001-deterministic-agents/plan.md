# Implementation Plan: Deterministic Content Agents

**Branch**: `001-deterministic-agents` | **Date**: 2025-11-19 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-deterministic-agents/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This feature implements two deterministic agents for D&D 5E content creation: a research agent that fetches data from 5e.tools via Playwright and caches it locally for reproducibility, and a content flavor agent that applies setting-appropriate tone to generated content. Both agents operate within Claude Code's agent swarm architecture, using only cached local data to ensure deterministic, repeatable output regardless of network state or execution timing.

## Technical Context

**Language/Version**: JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment
**Primary Dependencies**: Playwright (web automation), Claude Code Agent SDK (swarm orchestration), file-system operations (caching)
**Storage**: File-based caching in `/sources/5etools/` with JSON structure and `.meta.json` metadata files
**Testing**: NEEDS CLARIFICATION (Jest/Vitest for unit tests, Playwright Test for integration)
**Target Platform**: Windows (PowerShell environment) with Claude Code CLI
**Project Type**: Single - Claude Code slash command implementation
**Performance Goals**: Sub-5s research agent execution for cached data, sub-30s for fresh web fetch via Playwright
**Constraints**: Deterministic output (identical inputs produce identical outputs), offline-capable after initial fetch, max 3 concurrent agents
**Scale/Scope**: ~50 D&D entity types (monsters/spells/items), ~500 total cached entities, 2 agents (research + flavor)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: Research agent will fetch from 5e.tools and cache to `/sources/5etools/` with metadata. Flavor agent reads only from cached sources and setting documents.
- [x] **II. Deterministic Subagent Orchestration**: Research agent (`/dnd.research`) → outputs `research.md` + cached JSON. Flavor agent (`/dnd.flavor`) → reads cached data + setting.md → outputs flavored content. Clear input/output contracts.
- [x] **III. Hook-Enforced Quality Gates**: Pre-commit hooks will validate citation resolution, JSON schema validity, mechanical correctness (CR calculations, ability modifiers), and cross-reference integrity.
- [x] **IV. Template-Driven Content Structure**: Research output follows `research.md` format with citations. Flavored content follows existing D&D templates (monster-template.md, spell-template.md per Principle IV).
- [x] **V. Slash Commands as Single-Responsibility Agents**: `/dnd.research` (fetch + cache), `/dnd.flavor` (apply tone), `/dnd.validate` (run hooks). Each has single responsibility, composes into pipeline.

**Violations & Justifications**:

| Principle | Violation | Justification | Mitigation |
|-----------|-----------|---------------|------------|
| None | N/A | This feature implements the constitution's web research protocol (Principle I) and swarm patterns (Principle II) | N/A |

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
.claude/
├── commands/
│   ├── dnd-research.md       # Research agent slash command
│   ├── dnd-flavor.md         # Flavor agent slash command
│   └── dnd-validate.md       # Validation hook runner
└── hooks/
    └── pre-commit.ps1         # PowerShell pre-commit validation

sources/
└── 5etools/                   # Cached D&D data from 5e.tools
    ├── monsters/
    │   ├── vampire.json
    │   └── vampire.meta.json
    ├── spells/
    ├── items/
    ├── classes/
    ├── races/
    ├── backgrounds/
    └── feats/

.specify/
├── templates/
│   ├── research-template.md   # Research output format
│   ├── monster-template.md    # Stat block template
│   ├── spell-template.md      # Spell description template
│   └── setting-template.md    # Setting tone guidelines template
└── scripts/
    └── hooks/
        └── validate-citations.ps1  # Hook implementation

tests/
├── unit/
│   ├── research-agent.test.js
│   └── flavor-agent.test.js
└── integration/
    └── end-to-end-workflow.test.js
```

**Structure Decision**: Single project using Claude Code slash commands (`.claude/commands/`) as agent entry points. Agents are implemented as command markdown files that orchestrate Claude Code's built-in capabilities (file I/O, subprocess execution for Playwright). No traditional "src/" directory needed - agents run within Claude Code runtime. Tests validate agent determinism and hook correctness.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |

---

## Phase 0: Research Completed

**Status**: Complete
**Artifacts Generated**:
- [research.md](./research.md) - Technical decisions for testing, data extraction, agent SDK, file locking, and schema validation

**Key Decisions**:
1. **Testing Framework**: Vitest (native ESM, memfs integration, Playwright support)
2. **Data Extraction**: Playwright + GitHub JSON mirrors (deterministic, HAR-cached fallback)
3. **Agent Architecture**: Claude Code slash commands with file-based data passing
4. **File Locking**: proper-lockfile (cross-platform, atomic, exponential backoff)
5. **Schema Validation**: Zod (TypeScript-first, type inference, composability)

All NEEDS CLARIFICATION items from Technical Context resolved.

---

## Phase 1: Design Completed

**Status**: Complete
**Artifacts Generated**:
- [data-model.md](./data-model.md) - Entity schemas, validation rules, relationships
- [contracts/research-agent.md](./contracts/research-agent.md) - Research agent I/O contract
- [contracts/flavor-agent.md](./contracts/flavor-agent.md) - Flavor agent I/O contract
- [quickstart.md](./quickstart.md) - 5-minute getting started guide

**Data Model Summary**:
- Cached Source Entity (JSON files in `/sources/5etools/`)
- Source Metadata (`.meta.json` with hashes and timestamps)
- Research Document (citations to cached sources)
- Setting Document (tone guidelines)
- Flavored Content (enhanced stat blocks with preserved mechanics)

**Agent Contracts Summary**:
- `/dnd.research`: Fetch from 5e.tools, cache locally, output research.md
- `/dnd.flavor`: Read cache + setting, apply tone, preserve mechanics

---

## Post-Design Constitution Re-Check

**Re-evaluated**: 2025-11-19 after Phase 1 completion

### Compliance Verification

- [x] **I. Source Truth Authority**: Design enforces local caching in `/sources/5etools/` with metadata. All citations resolve to project files. No content generated from AI memory or uncached sources.

- [x] **II. Deterministic Subagent Orchestration**: Agent contracts explicitly define:
  - Input: Command parameters, file dependencies (cache, setting documents)
  - Output: Specific file paths, validated schemas
  - Error cases: All failure modes documented with exit codes
  - Idempotency: Identical inputs → identical outputs guaranteed

- [x] **III. Hook-Enforced Quality Gates**: Validation criteria specified in contracts:
  - Citation resolution (all `Source:` paths must exist)
  - Mechanical correctness (CR calculations, ability modifiers)
  - Schema validation (Zod against current version)
  - Cross-reference integrity (spell/monster/item names valid)

- [x] **IV. Template-Driven Content Structure**:
  - Research output follows research-template.md format
  - Flavored content follows monster-template.md, spell-template.md, item-template.md
  - All outputs include required sections, citations, mechanical data

- [x] **V. Slash Commands as Single-Responsibility Agents**:
  - `/dnd.research`: Only fetches and caches (no flavor, no validation)
  - `/dnd.flavor`: Only applies tone (no fetching, no mechanical changes)
  - `/dnd.validate`: Only validates (no generation, no modification)
  - Clear pipeline: research → flavor → validate → commit

### Design Integrity

**No violations introduced during design phase.**

The implemented design adheres to all constitution principles:
- Fetch-once-cache-locally pattern enforced via file locking
- Determinism guaranteed via hash validation and schema versioning
- Quality gates implemented via pre-commit hooks calling validation agents
- Templates defined for all content types
- Slash commands maintain single responsibility with explicit contracts

### Potential Risks Identified and Mitigated

| Risk | Mitigation |
|------|------------|
| Cache corruption from concurrent writes | proper-lockfile with atomic operations prevents race conditions |
| Upstream 5e.tools schema changes | Metadata includes schema version; agents detect mismatches and re-fetch |
| Non-deterministic flavor generation | Contract specifies rule-based tone application, not free-form AI inference |
| Broken citations after file moves | Pre-commit hooks validate all citations resolve before allowing commit |
| Mechanical errors in flavored content | Flavor agent validates input before processing, preserves mechanics exactly |

---

## Implementation Plan Status

**Phase 0 (Research)**: Complete
**Phase 1 (Design)**: Complete
**Phase 2 (Task Generation)**: Ready to begin (`/speckit.tasks`)

**Next Steps**:
1. Run `/speckit.tasks` to generate `tasks.md` with dependency-ordered implementation tasks
2. Run `/speckit.implement` to execute tasks sequentially
3. Implement pre-commit hooks for validation
4. Write tests (Vitest unit tests, Playwright integration tests)
5. Validate end-to-end workflow (research → flavor → validate → commit)

---

## Branch and Artifacts Summary

**Branch**: `001-deterministic-agents`
**Implementation Plan**: [C:\Dev\WW5E Content Writer\WW5E\specs\001-deterministic-agents\plan.md](file:///C:/Dev/WW5E%20Content%20Writer/WW5E/specs/001-deterministic-agents/plan.md)

**Generated Artifacts**:
- Technical Context: Filled (all NEEDS CLARIFICATION resolved)
- Constitution Check: Passed (no violations)
- Research: [research.md](./research.md) (5 decisions documented)
- Data Model: [data-model.md](./data-model.md) (5 entities, validation rules, relationships)
- Contracts: [contracts/research-agent.md](./contracts/research-agent.md), [contracts/flavor-agent.md](./contracts/flavor-agent.md)
- Quickstart: [quickstart.md](./quickstart.md) (5-minute user guide)
- Agent Context: Updated [CLAUDE.md](../../CLAUDE.md) with new technologies

**Planning Phase**: Complete
**Ready for**: Task generation (`/speckit.tasks`) and implementation (`/speckit.implement`)
