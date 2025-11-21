# Implementation Plan: Standardize Slash Command Naming

**Branch**: `004-rename-slash-commands` | **Date**: 2025-11-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/004-rename-slash-commands/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Standardize all D&D-related slash commands to use the `/dnd-` prefix for improved discoverability and consistency. Currently, the `/npc` command needs to be renamed to `/dnd-npc` to align with existing commands (`/dnd-research`, `/dnd-flavor`, `/dnd-validate`). This establishes a clear naming convention for all current and future D&D content generation commands, distinguishing them from project management commands (speckit.*).

## Technical Context

**Language/Version**: JavaScript/TypeScript (Node.js 18+)
**Primary Dependencies**: Existing project dependencies (no new dependencies required)
**Storage**: File-based slash commands in `.claude/commands/` directory
**Testing**: Vitest (existing test suite)
**Target Platform**: Claude Code CLI environment
**Project Type**: Single project (CLI tool)
**Performance Goals**: N/A (file rename operation, instant execution)
**Constraints**: Must preserve 100% of existing command functionality during rename
**Scale/Scope**: 1 command file rename + references in 11 project files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify compliance with `.specify/memory/constitution.md` principles:

- [x] **I. Source Truth Authority**: N/A - This feature is about project structure, not D&D content generation
- [x] **II. Deterministic Subagent Orchestration**: N/A - No new agents created, existing agent behavior unchanged
- [x] **III. Hook-Enforced Quality Gates**: N/A - No new quality gates required (could add command naming validation in future)
- [x] **IV. Template-Driven Content Structure**: N/A - This feature modifies command invocation, not content generation
- [x] **V. Slash Commands as Single-Responsibility Agents**: APPLIES - Standardizing command naming improves agent discoverability and follows principle of clear, predictable command structure

**Violations & Justifications**:

None - This feature aligns with constitutional principles by improving command organization (Principle V) while maintaining all existing agent responsibilities and contracts.

## Project Structure

### Documentation (this feature)

```text
specs/004-rename-slash-commands/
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
└── commands/
    ├── npc.md                    # TO RENAME → dnd-npc.md
    ├── dnd-research.md           # Already correct
    ├── dnd-flavor.md             # Already correct
    ├── dnd-validate.md           # Already correct
    └── speckit.*.md              # Excluded (project management)

src/
├── commands/
│   └── npc.ts                    # Implementation file (may reference old name)
└── [other source files]

tests/
└── integration/
    └── npcCommand.test.ts        # Test file (may reference old name)

specs/
└── 003-npc-slash-command/
    ├── spec.md                   # Documentation references old name
    ├── plan.md                   # Documentation references old name
    ├── quickstart.md             # Documentation references old name
    ├── tasks.md                  # Documentation references old name
    ├── research.md               # Documentation references old name
    ├── data-model.md             # Documentation references old name
    └── contracts/
        └── npc-command-interface.md  # Documentation references old name
```

**Structure Decision**: Single project structure is appropriate. This is a CLI tool with slash commands defined as markdown files in `.claude/commands/`. The rename affects one command file and its references throughout the codebase. No changes to the overall project architecture are needed.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations identified. This section is not applicable.

---

## Phase 0: Research

### Current State Analysis

**Existing Command Files**:
- `/npc` - `.claude/commands/npc.md` - NEEDS RENAME to `dnd-npc.md`
- `/dnd-research` - `.claude/commands/dnd-research.md` - Already follows convention
- `/dnd-flavor` - `.claude/commands/dnd-flavor.md` - Already follows convention
- `/dnd-validate` - `.claude/commands/dnd-validate.md` - Already follows convention
- `/speckit.*` - Multiple files - Excluded from rename (project management)

**Files Referencing `/npc`** (from Grep search):
1. `.claude/commands/npc.md` - Command definition file
2. `src/commands/npc.ts` - Implementation file
3. `tests/integration/npcCommand.test.ts` - Test file
4. `specs/003-npc-slash-command/spec.md` - Specification
5. `specs/003-npc-slash-command/plan.md` - Implementation plan
6. `specs/003-npc-slash-command/quickstart.md` - User guide
7. `specs/003-npc-slash-command/tasks.md` - Task list
8. `specs/003-npc-slash-command/research.md` - Research document
9. `specs/003-npc-slash-command/data-model.md` - Data model
10. `specs/003-npc-slash-command/contracts/npc-command-interface.md` - Contract spec
11. `specs/004-rename-slash-commands/spec.md` - Current feature spec
12. `specs/004-rename-slash-commands/checklists/requirements.md` - Current checklist

### Naming Convention Pattern

**Pattern**: `/dnd-<command-name>` for all D&D content generation commands

**Rationale**:
- **Namespace clarity**: Distinguishes D&D commands from project management commands
- **Autocomplete discoverability**: Users can type `/dnd-` and see all D&D tools
- **Consistency**: All three existing D&D commands already follow this pattern
- **Future-proofing**: Establishes clear convention for new commands

**Excluded patterns**:
- `/speckit.*` - Project management (Specify framework commands)
- Other tool-specific prefixes as they emerge

### Command Invocation Mechanism

**Current Implementation**:
- Slash commands defined in `.claude/commands/<name>.md`
- File name determines command invocation: `<name>.md` → `/<name>`
- Implementation scripts referenced via frontmatter or command content
- Command files include:
  - Frontmatter: description, allowed-tools, argument-hint
  - Content: Command documentation, usage examples, implementation details

**Rename Process**:
1. Rename `.claude/commands/npc.md` → `.claude/commands/dnd-npc.md`
2. Update command name references in:
   - Implementation code (`src/commands/npc.ts`)
   - Test files (`tests/integration/npcCommand.test.ts`)
   - Documentation (`specs/003-npc-slash-command/*.md`)
3. Verify command invocation works with new name

### Impact Analysis

**Breaking Change**: YES
- Users invoking `/npc` must update to `/dnd-npc`
- No backwards compatibility mechanism planned
- Clear migration path: replace `/npc` with `/dnd-npc`

**Risk Level**: LOW
- Single command affected
- Straightforward file rename
- No logic changes required
- Easy to test and verify

**Mitigation**:
- Update all documentation simultaneously
- Test renamed command before merging
- Clear commit message explaining the breaking change

### Best Practices Research

**Slash Command Naming Conventions** (from existing codebase):
- Use lowercase with hyphens for multi-word commands
- Use period separators for hierarchical commands (e.g., `speckit.plan`)
- Use prefix for domain-specific grouping (e.g., `dnd-`)

**Example patterns**:
- `dnd-research` - Domain prefix + action
- `dnd-flavor` - Domain prefix + action
- `dnd-validate` - Domain prefix + action
- `speckit.plan` - Tool namespace + action

**Recommendation**: Adopt `dnd-` prefix for all D&D content commands, establishing clear pattern for future additions (e.g., `/dnd-monster`, `/dnd-spell`, `/dnd-encounter`).

---

## Phase 1: Design

### Data Model

**Command Naming Pattern**:
```text
Pattern: /dnd-<action>
Where:
  - "dnd" = Domain namespace (D&D content generation)
  - "<action>" = Verb describing command purpose

Examples:
  - /dnd-npc (generate NPC)
  - /dnd-research (fetch and cache D&D data)
  - /dnd-flavor (apply setting tone)
  - /dnd-validate (verify content quality)

Future commands should follow:
  - /dnd-monster (generate monster stat block)
  - /dnd-spell (generate spell description)
  - /dnd-encounter (generate combat encounter)
```

**Command File Structure**:
```markdown
---
description: "Brief command description"
allowed-tools: ["Tool1", "Tool2"]
argument-hint: "[options]"
---

# Command Name

[Command documentation]

## Command Syntax
[Usage examples]

## Implementation
[Implementation details]
```

**Namespace Categories**:
1. **D&D Content** (`/dnd-*`) - Domain-specific content generation
2. **Project Management** (`/speckit.*`) - Specification and planning tools
3. **Future categories** - Reserved for additional tool namespaces as needed

### Command Migration Map

| Old Command | New Command | Status |
|-------------|-------------|--------|
| `/npc` | `/dnd-npc` | NEEDS MIGRATION |
| `/dnd-research` | `/dnd-research` | CORRECT (no change) |
| `/dnd-flavor` | `/dnd-flavor` | CORRECT (no change) |
| `/dnd-validate` | `/dnd-validate` | CORRECT (no change) |

### Contract: Command Rename Interface

**Operation**: Rename Slash Command

**Inputs**:
- Old command file path: `.claude/commands/npc.md`
- New command file path: `.claude/commands/dnd-npc.md`
- Reference locations: List of files containing `/npc` references

**Outputs**:
- Renamed command file with preserved content
- Updated references in all documentation and code files
- Verified command invocation with new name

**Constraints**:
- Command functionality must remain 100% unchanged
- All existing command arguments and behavior preserved
- Command metadata (description, allowed-tools) unchanged
- Only invocation name changes

**Validation**:
- New command file exists at expected path
- Old command file removed
- All references updated to new name
- Command executes successfully with new name
- Test suite passes with updated references

### Quickstart Guide

**For Users**:

```bash
# Old usage (NO LONGER WORKS after this change)
/npc --quick --party-level 5

# New usage (REQUIRED after this change)
/dnd-npc --quick --party-level 5
```

**Migration Steps**:

1. **Update any saved scripts or documentation**:
   - Search for `/npc` in your personal notes/scripts
   - Replace with `/dnd-npc`

2. **Use the new command**:
   ```bash
   /dnd-npc [options]
   ```

3. **Discover all D&D commands**:
   ```bash
   # Type /dnd- and press tab to see all D&D commands
   /dnd-<TAB>
   ```

**Available D&D Commands After This Change**:
- `/dnd-npc` - Generate D&D 5E NPCs (formerly `/npc`)
- `/dnd-research` - Fetch and cache D&D data from 5e.tools
- `/dnd-flavor` - Apply setting-appropriate tone to content
- `/dnd-validate` - Verify citations and mechanical correctness

**Future D&D Commands** (follow same pattern):
- `/dnd-monster` - Generate monster stat blocks
- `/dnd-spell` - Generate spell descriptions
- `/dnd-encounter` - Generate combat encounters

---

## Phase 2: Tasks (Deferred to /speckit.tasks)

Task generation is handled by the `/speckit.tasks` command and is not part of the `/speckit.plan` command. See `tasks.md` after running `/speckit.tasks`.

---

## Implementation Notes

### Pre-Implementation Checklist

- [x] All research completed (command structure, naming patterns, impact analysis)
- [x] Data model defined (naming pattern, migration map, contract)
- [x] Quickstart guide created for users
- [x] No constitution violations identified
- [x] Breaking change acknowledged and documented

### Post-Implementation Validation

After implementing the rename, verify:

1. **Command File**:
   - [X] `.claude/commands/dnd-npc.md` exists
   - [X] `.claude/commands/npc.md` removed
   - [X] Command content unchanged (only file name changed)

2. **Command Invocation**:
   - [X] `/dnd-npc` executes successfully
   - [X] `/npc` returns "command not found" (expected)
   - [X] All command arguments work identically

3. **References Updated**:
   - [X] `src/commands/npc.ts` - Implementation references updated
   - [X] `tests/integration/npcCommand.test.ts` - Test references updated
   - [X] All `specs/003-npc-slash-command/*.md` files - Documentation updated
   - [X] No remaining references to old `/npc` name (except historical context)

4. **Test Suite**:
   - [X] `npm test` passes (21 tests passed)
   - [X] Integration tests for dnd-npc command pass
   - [X] No broken references in test output

5. **Documentation**:
   - [X] Quickstart guide reflects new command name
   - [X] All usage examples updated
   - [X] Migration notes added to relevant documentation (README.md and CLAUDE.md)

### Risk Mitigation

**Risk**: Users have `/npc` in saved scripts or workflows
**Mitigation**: Clear documentation, commit message explains breaking change, quickstart guide provides migration instructions

**Risk**: Missed references in code or documentation
**Mitigation**: Comprehensive grep search before and after implementation, test suite validation

**Risk**: Command functionality changes during rename
**Mitigation**: Only rename file and update references, no logic changes, thorough testing

---

## Related Documentation

- **Feature Specification**: [specs/004-rename-slash-commands/spec.md](spec.md)
- **Original NPC Command Spec**: [specs/003-npc-slash-command/spec.md](../003-npc-slash-command/spec.md)
- **Constitution**: [.specify/memory/constitution.md](../../.specify/memory/constitution.md)
- **Project README**: [README.md](../../README.md)

---

**Plan Status**: COMPLETE - Ready for `/speckit.tasks`
