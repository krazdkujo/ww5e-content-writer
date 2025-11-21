# Feature Specification: Standardize Slash Command Naming

**Feature Branch**: `004-rename-slash-commands`
**Created**: 2025-11-20
**Status**: Draft
**Input**: User description: "all slash commands, existing and going forward, should start with /dnd-(command)"

## User Scenarios & Testing

### User Story 1 - Consistent Command Discovery (Priority: P1)

Users need a clear, predictable naming pattern to discover and use D&D content generation commands. By prefixing all D&D-related commands with `/dnd-`, users can easily identify domain-specific commands and distinguish them from project management commands (speckit) or other utilities.

**Why this priority**: This is the foundation for command discoverability and user experience. Without consistent naming, users must memorize arbitrary command names or consult documentation frequently.

**Independent Test**: Can be fully tested by listing available commands and verifying all D&D-related commands follow the `/dnd-` prefix pattern, while project management commands remain unchanged.

**Acceptance Scenarios**:

1. **Given** a user types `/dnd-` and presses tab, **When** the autocomplete activates, **Then** all D&D content commands are shown with the `/dnd-` prefix
2. **Given** existing D&D commands like `/npc`, **When** user attempts to use them, **Then** system recognizes the renamed `/dnd-npc` command
3. **Given** project management commands like `/speckit.plan`, **When** user invokes them, **Then** they continue to work without the `/dnd-` prefix

---

### User Story 2 - Backwards Compatibility Notice (Priority: P2)

Users who have existing workflows or documentation referencing old command names should understand that commands have been renamed and know how to update their usage.

**Why this priority**: Reduces user confusion during transition period and helps users migrate smoothly to new naming convention.

**Independent Test**: Can be tested by attempting to use old command names and receiving clear guidance on the new names.

**Acceptance Scenarios**:

1. **Given** a user types an old command name like `/npc`, **When** the command is not found, **Then** user receives a clear error message suggesting the new `/dnd-npc` command
2. **Given** existing documentation or scripts using old command names, **When** user reviews command list, **Then** they can easily map old names to new names

---

### User Story 3 - Future Command Consistency (Priority: P3)

All future D&D-related slash commands should automatically follow the `/dnd-` naming convention, ensuring ongoing consistency.

**Why this priority**: Prevents regression and ensures the naming standard is maintained as the project grows.

**Independent Test**: Can be tested by creating a new D&D-related command and verifying it follows the `/dnd-` prefix pattern.

**Acceptance Scenarios**:

1. **Given** a developer creates a new D&D content command, **When** they name the command file, **Then** the naming convention is clear and documented
2. **Given** multiple D&D-related commands exist, **When** user views the command list, **Then** all D&D commands are grouped under the `/dnd-` prefix

---

### Edge Cases

- What happens when a user has bookmarks or scripts referencing old command names?
- How does the system handle case sensitivity (e.g., `/DND-npc` vs `/dnd-npc`)?
- What if a command name conflicts with an existing `/dnd-` prefixed command?
- How are commands documented to indicate which are D&D-specific vs project management?

## Requirements

### Functional Requirements

- **FR-001**: System MUST rename all existing D&D-related slash commands to use the `/dnd-` prefix
- **FR-002**: System MUST preserve project management commands (speckit.*) without the `/dnd-` prefix
- **FR-003**: System MUST maintain all command functionality during and after the rename
- **FR-004**: System MUST update all documentation, README files, and help text to reflect new command names
- **FR-005**: System MUST ensure command files are named consistently with their invocation syntax
- **FR-006**: All future D&D content commands MUST follow the `/dnd-` prefix naming convention
- **FR-007**: System MUST maintain any command aliases or references in configuration files

### Key Entities

- **Slash Command**: A user-invokable command starting with `/` that triggers specific functionality
  - Attributes: command name, file path, invocation syntax, command category (D&D vs project management)
  - Relationships: Commands may reference other commands or documentation

- **Command Category**: Logical grouping of related commands
  - D&D Content Commands: Tools for generating and managing D&D content (should have `/dnd-` prefix)
  - Project Management Commands: Tools for specification and project workflows (speckit.* pattern)

## Success Criteria

### Measurable Outcomes

- **SC-001**: All D&D-related commands are invokable with the `/dnd-` prefix
- **SC-002**: Zero D&D-related commands remain without the `/dnd-` prefix
- **SC-003**: All project management commands continue to work with their existing names
- **SC-004**: Command help documentation accurately reflects all renamed commands
- **SC-005**: Users can discover all D&D commands by typing `/dnd-` and using autocomplete
- **SC-006**: 100% of existing command functionality is preserved after renaming

## Scope

### In Scope

- Renaming existing D&D-related slash command files
- Updating command documentation and help text
- Updating any references to old command names in project files
- Establishing naming convention documentation for future commands

### Out of Scope

- Maintaining backwards compatibility with old command names (breaking change)
- Renaming non-D&D commands (e.g., speckit.* commands remain unchanged)
- Creating new commands beyond the renaming task
- Modifying command functionality or behavior

## Assumptions

- Users will accept a breaking change that requires updating command invocations
- Command autocomplete functionality exists and will automatically pick up renamed commands
- File-based slash commands follow the pattern where filename matches invocation syntax
- Documentation exists in README or similar files that reference command names

## Dependencies

- Access to `.claude/commands/` directory structure
- Understanding of existing command invocation mechanisms
- Project documentation files that may reference command names

## Risk Assessment

### Technical Risks

- **Medium**: Breaking existing user workflows that rely on old command names
  - Mitigation: Clear documentation and migration guide

- **Low**: Missing references to old command names in documentation or config files
  - Mitigation: Comprehensive search across all project files

### User Impact

- **Medium**: Users must update their muscle memory and any saved scripts
  - Mitigation: Clear error messages and documentation

## Notes

Currently identified D&D commands requiring rename:
- `/npc` → `/dnd-npc`

Already following convention:
- `/dnd-research` (correct)
- `/dnd-flavor` (correct)
- `/dnd-validate` (correct)

Excluded from rename (project management):
- All `/speckit.*` commands
