# Research: Slash Command Renaming

**Feature**: Standardize Slash Command Naming
**Date**: 2025-11-20
**Status**: Complete

## Overview

Research into renaming slash commands to establish a consistent `/dnd-` prefix pattern for all D&D content generation commands.

## Current State Analysis

### Existing Command Structure

**D&D Content Commands**:
- `/npc` - Generate D&D 5E NPCs (NEEDS RENAME)
- `/dnd-research` - Fetch D&D entities from 5e.tools (CORRECT)
- `/dnd-flavor` - Apply setting-appropriate tone (CORRECT)
- `/dnd-validate` - Verify citations and mechanics (CORRECT)

**Project Management Commands**:
- `/speckit.specify` - Create feature specification
- `/speckit.plan` - Generate implementation plan
- `/speckit.tasks` - Generate task list
- `/speckit.clarify` - Ask clarifying questions
- `/speckit.analyze` - Analyze cross-artifact consistency
- `/speckit.checklist` - Generate custom checklists
- `/speckit.constitution` - Create/update project constitution
- `/speckit.implement` - Execute implementation plan
- `/speckit.taskstoissues` - Convert tasks to GitHub issues

### Command File Mechanism

**Location**: `.claude/commands/`

**File Naming**: `<command-name>.md` → `/<command-name>`

**Structure**:
```markdown
---
description: "Command description"
allowed-tools: ["Tool1", "Tool2"]
argument-hint: "[options]"
---

# Command Documentation
...
```

### References Found

Grep search for `/npc` found 12 files:
1. `.claude/commands/npc.md` - Command definition
2. `src/commands/npc.ts` - Implementation
3. `tests/integration/npcCommand.test.ts` - Tests
4-10. `specs/003-npc-slash-command/*.md` - Documentation
11-12. `specs/004-rename-slash-commands/*.md` - Current feature docs

## Decision: Adopt `/dnd-` Prefix Pattern

### Rationale

1. **Namespace Clarity**
   - Distinguishes D&D content commands from project management commands
   - Three existing D&D commands already use this pattern
   - Clear semantic separation

2. **Discoverability**
   - Users can type `/dnd-` and tab-complete to see all D&D commands
   - Autocomplete groups related commands together
   - Reduces cognitive load (don't need to memorize arbitrary names)

3. **Consistency**
   - All D&D commands follow same pattern
   - Easier to document and explain
   - Predictable naming for future commands

4. **Future-Proofing**
   - Establishes pattern for additional D&D commands:
     - `/dnd-monster` (generate monster stat blocks)
     - `/dnd-spell` (generate spell descriptions)
     - `/dnd-encounter` (generate combat encounters)
     - `/dnd-item` (generate magic items)
     - `/dnd-location` (generate adventure locations)

### Alternatives Considered

**Option 1: Keep `/npc` unchanged**
- Pros: No breaking change
- Cons: Inconsistent with 75% of D&D commands, confusing for users
- REJECTED: Inconsistency outweighs stability benefit

**Option 2: Remove prefix from all D&D commands**
- Pros: Shorter command names
- Cons: Namespace collision risk, harder to discover related commands
- REJECTED: Three commands already use `/dnd-` prefix, would require more changes

**Option 3: Use hierarchical naming like `/dnd.npc`**
- Pros: Similar to speckit pattern
- Cons: Existing commands use hyphens, not periods; periods better for hierarchical grouping
- REJECTED: `/dnd-` pattern already established and works well

### Implementation Approach

**Strategy**: Rename file and update all references

**Steps**:
1. Rename `.claude/commands/npc.md` → `.claude/commands/dnd-npc.md`
2. Update implementation code references
3. Update test file references
4. Update all documentation
5. Test renamed command
6. Verify no broken references remain

**Breaking Change**: YES
- Users must update from `/npc` to `/dnd-npc`
- No backwards compatibility (clean break)
- Clear migration path documented

## Best Practices for Slash Commands

### Naming Conventions

**Pattern Formats**:
1. **Domain-prefixed**: `/domain-action` (e.g., `/dnd-research`)
   - Use when: Multiple related commands in same domain
   - Benefit: Namespace grouping, discoverability

2. **Hierarchical**: `/namespace.action` (e.g., `/speckit.plan`)
   - Use when: Commands are tools within a framework
   - Benefit: Clear ownership, logical grouping

3. **Simple**: `/action` (e.g., `/help`)
   - Use when: Standalone utility commands
   - Benefit: Short, memorable

**Guidelines**:
- Use lowercase letters
- Use hyphens for multi-word commands within domain prefix
- Use periods for hierarchical separation
- Keep action verbs clear (research, generate, validate, flavor)
- Avoid abbreviations unless widely known

### Command Organization

**Current Project Structure**:
```text
.claude/commands/
├── dnd-flavor.md          # D&D content domain
├── dnd-npc.md             # D&D content domain (after rename)
├── dnd-research.md        # D&D content domain
├── dnd-validate.md        # D&D content domain
├── speckit.analyze.md     # Project management framework
├── speckit.checklist.md   # Project management framework
├── speckit.clarify.md     # Project management framework
├── speckit.constitution.md # Project management framework
├── speckit.implement.md   # Project management framework
├── speckit.plan.md        # Project management framework
├── speckit.specify.md     # Project management framework
├── speckit.tasks.md       # Project management framework
└── speckit.taskstoissues.md # Project management framework
```

**Pattern**:
- **Domain grouping**: `/dnd-*` for D&D content
- **Framework grouping**: `/speckit.*` for specification tools
- **Future**: Additional domain prefixes as needed

## Impact Analysis

### Files Requiring Updates

**Command Definition** (1 file):
- `.claude/commands/npc.md` → rename to `dnd-npc.md`

**Implementation** (1 file):
- `src/commands/npc.ts` - Update any hardcoded command name references

**Tests** (1 file):
- `tests/integration/npcCommand.test.ts` - Update command invocation

**Documentation** (7 files in specs/003-npc-slash-command/):
- `spec.md` - Update command references
- `plan.md` - Update command references
- `quickstart.md` - Update usage examples
- `tasks.md` - Update task descriptions
- `research.md` - Update command mentions
- `data-model.md` - Update command mentions
- `contracts/npc-command-interface.md` - Update contract documentation

**Current Feature Docs** (2 files - historical context, no updates needed):
- `specs/004-rename-slash-commands/spec.md` - Already discusses rename
- `specs/004-rename-slash-commands/checklists/requirements.md` - Already discusses rename

### Risk Assessment

**Risk Level**: LOW

**Breaking Change Impact**:
- Single command affected
- No API changes (command arguments unchanged)
- Only invocation name changes
- Clear migration path

**Mitigation**:
- Update all references in single commit
- Test thoroughly before merge
- Document breaking change in commit message
- Provide migration guide in quickstart

## Validation Criteria

### Pre-Merge Checks

- [ ] `.claude/commands/dnd-npc.md` exists
- [ ] `.claude/commands/npc.md` removed
- [ ] Command content identical (only filename changed)
- [ ] `/dnd-npc` executes successfully
- [ ] `/npc` returns "command not found"
- [ ] All command arguments work identically
- [ ] `src/commands/npc.ts` updated
- [ ] `tests/integration/npcCommand.test.ts` updated
- [ ] All `specs/003-npc-slash-command/*.md` updated
- [ ] Test suite passes (`npm test`)
- [ ] No grep matches for `/npc` (except historical context)

## Recommendations

### For This Feature

1. **Perform rename in single atomic commit**
   - All file changes together
   - Easier to review
   - Easier to revert if needed

2. **Test command invocation before merging**
   - Verify `/dnd-npc` works
   - Verify all arguments/options work
   - Run integration tests

3. **Document breaking change clearly**
   - Commit message explains rename
   - Quickstart guide provides migration instructions
   - Note in PR description

### For Future Commands

1. **Always use `/dnd-` prefix for D&D content commands**
   - Maintains consistency
   - Follows established pattern
   - Improves discoverability

2. **Document command naming conventions**
   - Add section to README or CONTRIBUTING guide
   - Explain when to use which pattern
   - Provide examples

3. **Consider command naming during specification**
   - Name commands early in spec phase
   - Validate name follows conventions
   - Check for conflicts with existing commands

## Related Research

### Claude Code Slash Command Documentation

**Command File Structure** (from existing commands):
- Frontmatter metadata (YAML)
- Markdown documentation
- Usage examples
- Implementation references

**Best Practices** (observed in codebase):
- Clear, concise descriptions
- Comprehensive argument documentation
- Error code definitions
- Related documentation links

### D&D Domain-Specific Patterns

**Command Categories** (potential future expansion):
- **Content Generation**: `/dnd-npc`, `/dnd-monster`, `/dnd-spell`, `/dnd-encounter`
- **Research & Fetching**: `/dnd-research`
- **Content Transformation**: `/dnd-flavor`
- **Quality Assurance**: `/dnd-validate`

**Naming Consistency**:
- All use imperative verb (research, flavor, validate, npc)
- All lowercase
- No abbreviations
- Clear, single-purpose names

## Conclusion

Renaming `/npc` to `/dnd-npc` is the correct decision:
- Aligns with 75% of existing D&D commands
- Improves discoverability and consistency
- Establishes clear pattern for future commands
- Low implementation risk
- Clear migration path for users

Proceed with implementation as outlined in plan.md.
