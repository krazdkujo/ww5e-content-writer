<!--
Sync Impact Report:
Version: 1.1.0 (MINOR update)
Ratification: 2025-11-19
Last Amended: 2025-11-19
Modified Principles:
  - Principle I: Source Truth Authority → Expanded to formalize 5e.tools as exclusive external source with local caching protocol
Added Sections: Web Research Protocol under Principle I
Removed Sections: None
Templates Status:
  - plan-template.md: ✅ Compatible (Constitution Check section references principles)
  - spec-template.md: ✅ Compatible (Requirements align with source truth principle)
  - tasks-template.md: ✅ Compatible (Task structure supports deterministic validation)
  - All command files: ✅ Compatible (Designed for Claude Code agent swarm pattern)
Follow-up TODOs:
  - Create /sources/5etools/ directory structure
  - Implement /dnd.research command with fetch-and-cache workflow
  - Update pre-commit hooks to validate /sources/ citations
-->

# WW5E Content Writer Constitution

## Core Principles

### I. Source Truth Authority

All Dungeons & Dragons 5th Edition content MUST derive from 5e.tools data cached locally in the project repository. No content may be generated from AI memory, inference, or uncached external sources.

**Rationale**: D&D has precise mechanical rules, lore consistency requirements, and complex interdependencies (spells, monsters, items, abilities). Generating content from AI memory risks mechanical errors, lore conflicts, and broken cross-references. 5e.tools provides comprehensive, structured D&D 5E data that can be fetched and cached locally, ensuring every stat block, spell description, and rule reference is traceable, reproducible, and mechanically accurate.

**Web Research Protocol**:

Agents MAY fetch D&D content from 5e.tools during research phases, subject to these requirements:

1. **Fetch Once, Cache Locally**:
   - Content fetched from 5e.tools MUST be immediately saved to `/sources/5etools/` with structured organization
   - Subsequent operations read from local cache, never re-fetching from web
   - This ensures deterministic generation even if upstream changes

2. **Metadata Tracking**:
   - Each cached file MUST have companion `.meta.json` file recording:
     - Source URL
     - Fetch timestamp
     - Content hash (for change detection)
     - Fetching agent/command
   - Example: `/sources/5etools/monsters/vampire.json` + `/sources/5etools/monsters/vampire.meta.json`

3. **Structured Storage**:
   ```
   sources/5etools/
   ├── monsters/        # Creature stat blocks
   ├── spells/          # Spell descriptions
   ├── items/           # Magic items and equipment
   ├── classes/         # Character classes
   ├── races/           # Player races
   ├── backgrounds/     # Character backgrounds
   └── feats/           # Feats and abilities
   ```

4. **Citation Format**:
   - All generated content MUST cite local cache paths, not URLs
   - Format: `Source: /sources/5etools/monsters/vampire.json`
   - Pre-commit hooks validate cited files exist

5. **Manual Re-fetch Only**:
   - Cached content is never automatically updated
   - User must explicitly run re-fetch commands to update sources
   - This prevents silent upstream changes from breaking reproducibility

**Implementation**:
- Research commands check cache first, fetch if missing
- All citations reference local `/sources/5etools/` files
- Hooks validate that citations exist and resolve to actual files
- Ambiguity or missing source information blocks content generation until clarified

### II. Deterministic Subagent Orchestration

Content creation workflows execute through deterministic subagent swarms where each agent has a single, well-defined responsibility, explicit input/output contracts, and repeatable behavior. Agent coordination follows declarative dependency chains, not emergent behavior.

**Rationale**: D&D content has complex interdependencies (monsters reference spells, adventures reference locations, items reference abilities). Non-deterministic generation produces inconsistent cross-references, broken stat blocks, and unreproducible errors. Deterministic swarms ensure every content piece generates identically given the same source inputs, enabling reliable iteration and debugging.

**Implementation**:
- Each slash command (`/speckit.specify`, `/speckit.plan`, etc.) represents a deterministic agent
- Agent input: source documents + prior agent outputs (spec.md, plan.md, tasks.md)
- Agent output: validated artifacts with explicit dependencies
- No agent may access network resources or non-project files during execution
- Agent behavior documented in `/claude/commands/*.md` with explicit IO contracts

### III. Hook-Enforced Quality Gates

Git hooks enforce mandatory validation checkpoints before content enters version control. Hooks validate source citations, mechanical correctness, lore consistency, and cross-reference integrity. No commit succeeds without passing all gates.

**Rationale**: D&D content errors compound quickly—one incorrect ability score modifier invalidates an entire stat block; one lore inconsistency breaks campaign continuity. Manual review catches some errors but fails under time pressure or volume. Automated hooks provide deterministic quality baselines that never tire or skip steps.

**Implementation**:
- Pre-commit hooks validate:
  - All citations resolve to files in `/sources/`
  - Stat blocks match 5E rules (ability score modifiers, CR calculations, proficiency bonuses)
  - Cross-references (spell names, monster names, item names) exist in project content
  - Markdown structure adheres to templates
- Hooks implemented in `.git/hooks/` as PowerShell scripts (Windows environment)
- Hook failures block commits with actionable error messages
- Hooks are versioned in `.specify/scripts/hooks/` and symlinked into `.git/hooks/`

### IV. Template-Driven Content Structure

All D&D content follows strict markdown templates that enforce consistent structure, mandatory sections, and validation markers. Templates define the contract between human intent, AI generation, and automated validation.

**Rationale**: D&D content serves multiple audiences (DMs, players, publishers) with different consumption patterns. Inconsistent structure makes content unusable—a DM can't quickly find a monster's legendary actions if they're in arbitrary locations. Templates ensure every stat block, adventure location, or magic item appears in the expected format with required information.

**Implementation**:
- Templates live in `.specify/templates/` and define:
  - Required sections and ordering
  - Validation markers (e.g., `[NEEDS_VERIFICATION: CR calculation]`)
  - Citation format (e.g., `Source: PHB p.123`)
  - Cross-reference patterns
- Content types have dedicated templates:
  - `monster-template.md` for creature stat blocks
  - `spell-template.md` for spell descriptions
  - `location-template.md` for adventure locations
  - `item-template.md` for magic items
- Generation agents fill templates; validation agents check template conformance

### V. Slash Commands as Single-Responsibility Agents

Each slash command implements exactly one content workflow step with explicit prerequisites and outputs. Commands compose into pipelines but never overlap in responsibility.

**Rationale**: Complex workflows (like generating a complete adventure) involve research, stat block generation, lore integration, encounter balancing, and treasure allocation. Monolithic commands create untestable black boxes. Single-responsibility commands enable parallel execution, granular error recovery, and targeted iteration.

**Implementation**:
- Command structure follows pattern:
  - `/dnd.research <topic>` → Searches sources, outputs `research.md`
  - `/dnd.monster <concept>` → Reads `research.md`, outputs `monster.md`
  - `/dnd.encounter <difficulty>` → Reads `monster.md`, outputs `encounter.md`
  - `/dnd.validate` → Reads all `.md`, runs hooks, outputs validation report
- Commands declare dependencies via frontmatter:
  ```yaml
  prerequisites:
    - research.md
    - sources/MM.pdf
  outputs:
    - monster.md
  ```
- Command execution logs all file reads/writes for reproducibility

## Workflow Standards

### Content Generation Pipeline

Standard workflow for creating new D&D content:

1. **Specification** (`/speckit.specify "Create vampire lord stat block"`)
   - Captures user intent in `spec.md`
   - Identifies required sources
   - Marks clarification needs

2. **Research** (`/dnd.research vampire`)
   - Searches `/sources/` for vampire references
   - Extracts canonical mechanics, lore, variants
   - Outputs `research.md` with citations

3. **Planning** (`/speckit.plan`)
   - Determines stat block components (abilities, actions, legendary actions)
   - Identifies dependencies (spell references, legendary resistance mechanics)
   - Generates `plan.md` with component breakdown

4. **Task Generation** (`/speckit.tasks`)
   - Creates atomic tasks from plan (base stats → abilities → actions → legendary)
   - Orders tasks by dependency
   - Outputs `tasks.md`

5. **Implementation** (`/speckit.implement`)
   - Executes tasks sequentially
   - Generates content following templates
   - Validates citations at each step

6. **Validation** (`/dnd.validate`)
   - Runs all quality gates
   - Checks mechanical correctness (CR, ability modifiers, proficiency)
   - Verifies cross-references and citations
   - Blocks merge if validation fails

### Parallel Subagent Execution

When tasks have no dependencies, launch agents in parallel:

```bash
# Independent research tasks execute concurrently
/dnd.research vampire
/dnd.research legendary-actions
/dnd.research shapechanger-mechanics
```

**Constraints**:
- Maximum 3 concurrent research agents (avoid rate limiting, maintain readability)
- Agents write to separate files (no write conflicts)
- Coordinator agent waits for all parallel completions before proceeding

### Error Recovery Protocol

When validation fails or content generation errors:

1. **Capture Error Context**:
   - Failed task ID from `tasks.md`
   - Validation error message
   - Input files and source citations used

2. **Isolate Failure**:
   - Re-run only failed task, not entire pipeline
   - Use `--debug` flag for verbose agent logging

3. **Root Cause Analysis**:
   - Check if source citation is incorrect
   - Verify template sections are complete
   - Validate mechanical calculations manually

4. **Fix and Retry**:
   - Update source citation or template fill
   - Re-run task with same inputs
   - Verify deterministic re-execution produces same output

5. **Update Validation**:
   - If error reveals gap in hooks, update hook logic
   - Add regression test to hook suite

## Quality Gates

### Pre-Commit Hook Checklist

Every commit MUST pass:

- [ ] **Citation Validation**: All `Source: <reference>` markers resolve to files in `/sources/`
- [ ] **Mechanical Correctness**:
  - Ability score modifiers match D&D 5E formula: `(score - 10) / 2` rounded down
  - Challenge Rating calculations follow DMG formulas
  - Proficiency bonuses match CR per PHB table
  - Spell save DCs calculated correctly: `8 + proficiency + ability modifier`
- [ ] **Cross-Reference Integrity**:
  - All spell names exist in project spell content or source documents
  - All monster names referenced in encounters exist
  - All magic items referenced have definitions
- [ ] **Template Conformance**:
  - Required sections present (Armor Class, Hit Points, Speed, etc. for monsters)
  - Sections in correct order per template
  - No `[NEEDS_VERIFICATION]` markers remain
- [ ] **Lore Consistency** (manual review required):
  - Content aligns with established campaign setting
  - No contradictions with prior content

### Content Review Process

Before marking content complete:

1. **Automated Validation**: Pre-commit hooks pass
2. **Peer Review**: Second person reviews mechanical accuracy
3. **Playtesting**: Content used in actual game session (for adventures/encounters)
4. **Revision Cycle**: Address feedback, re-run validation
5. **Approval**: Content merged to main branch

## Governance

This constitution supersedes all other practices. Any deviation requires documented justification and approval via PR comment.

**Amendment Process**:
1. Propose change via GitHub issue with rationale
2. Update constitution in dedicated branch
3. Update all dependent templates and commands
4. Run full validation suite to verify no breakage
5. Require approval from project maintainer
6. Merge with version bump (semantic versioning)

**Compliance Verification**:
- All PRs include checklist verifying constitution adherence
- Monthly audits review recent content for principle violations
- Violations trigger constitution clarification or content rework

**Versioning Policy**:
- MAJOR: Principle removal or redefinition changing workflow contracts
- MINOR: New principle addition or significant section expansion
- PATCH: Clarifications, typo fixes, non-semantic refinements

**Version**: 1.1.0 | **Ratified**: 2025-11-19 | **Last Amended**: 2025-11-19
