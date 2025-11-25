# Feature Specification: Session Output Structure

**Feature Branch**: `010-session-output-structure`
**Created**: 2025-11-25
**Status**: Draft
**Input**: User description: "Each generated session should be in the sessions folder in its own named subfolder, inside that it should be the session document, and there should be a folder for the stat blocks for all enemies used in the encounter, and a document just for the DM with detailed setting notes."

## Clarifications

### Session 2025-11-25

- Q: How should enemy stat blocks be generated? → A: Use cached data if it matches theme or generic stat block fits; otherwise invoke `/dnd-npc` workflow to generate custom stat blocks.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Organized Session Subfolder Output (Priority: P1)

A Dungeon Master generates a session and receives all content organized in a dedicated subfolder within the `sessions/` directory. The subfolder contains the main session document along with supporting materials, making it easy to locate and reference all session-related content together.

**Why this priority**: This is the core organizational change - without the subfolder structure, all other components cannot be properly organized.

**Independent Test**: Can be fully tested by invoking `/dnd-session "Ambush at the mountain pass"` and verifying a new folder is created at `sessions/ambush-at-the-mountain-pass/` containing at minimum a `session.md` file.

**Acceptance Scenarios**:

1. **Given** the user generates a session with a descriptive prompt, **When** the session is created, **Then** a subfolder with a slug-formatted name is created inside `sessions/`.
2. **Given** the user generates a session with the `--output` flag specifying a custom name, **When** the session is created, **Then** the subfolder uses the custom name as the folder name.
3. **Given** a session subfolder with the same name already exists, **When** generating a new session, **Then** the system appends a version number (e.g., `ambush-at-the-mountain-pass-2`).

---

### User Story 2 - Enemy Stat Blocks Folder (Priority: P1)

A Dungeon Master generates a session with combat encounters and receives stat blocks for all enemies used in those encounters, organized in a dedicated `enemies/` subfolder within the session folder. This allows the DM to reference enemy stats without searching through other files or external sources.

**Why this priority**: Stat blocks are essential reference material for running combat encounters. Having them bundled with the session eliminates the need to cross-reference external sources during play.

**Independent Test**: Can be fully tested by generating a session with at least one combat encounter and verifying an `enemies/` folder exists containing markdown stat blocks for each unique enemy type referenced in the session.

**Acceptance Scenarios**:

1. **Given** a session includes combat encounters with enemies, **When** the session is generated, **Then** an `enemies/` subfolder is created within the session folder.
2. **Given** a combat encounter references a specific creature (e.g., "3 Hobgoblins"), **When** viewing the enemies folder, **Then** a stat block file `hobgoblin.md` exists with complete 5E stat block information.
3. **Given** multiple encounters use the same enemy type, **When** viewing the enemies folder, **Then** only one stat block file exists for that enemy (no duplicates).
4. **Given** a session has no combat encounters, **When** the session is generated, **Then** no `enemies/` folder is created (folder is omitted rather than empty).

---

### User Story 3 - DM Setting Notes Document (Priority: P1)

A Dungeon Master generates a session and receives a separate document containing detailed setting notes exclusively for DM preparation. This document includes background information, NPC motivations, secret plot details, and environmental nuances that should not appear in player-facing content.

**Why this priority**: Separating DM-only content from the main session document protects spoilers and provides a dedicated reference for pre-session preparation.

**Independent Test**: Can be fully tested by generating a session and verifying a `dm-notes.md` file exists in the session folder containing setting details, NPC backgrounds, and any secret information not included in the main session document.

**Acceptance Scenarios**:

1. **Given** the user generates a session, **When** the session folder is created, **Then** a `dm-notes.md` file exists alongside the main session document.
2. **Given** the session includes NPCs or factions, **When** viewing DM notes, **Then** the document includes NPC motivations, hidden agendas, and background information.
3. **Given** the session location has history or secrets, **When** viewing DM notes, **Then** the document includes lore, hidden areas, and information players might discover through investigation.
4. **Given** the session has plot hooks or future connections, **When** viewing DM notes, **Then** the document includes suggestions for follow-up adventures and unresolved threads.

---

### User Story 4 - Session Index/Manifest (Priority: P3)

A Dungeon Master wants a quick reference index within each session folder that lists all components and provides navigation links to each document and subfolder.

**Why this priority**: An index improves usability but is supplementary to the core deliverables (session document, enemies, DM notes).

**Independent Test**: Can be tested by generating a session and verifying a `README.md` or `index.md` file exists in the session folder with links to all other components.

**Acceptance Scenarios**:

1. **Given** a session folder is created, **When** viewing the folder contents, **Then** an index file lists all components with relative links.
2. **Given** the session includes enemies, **When** viewing the index, **Then** each enemy stat block is listed with a direct link.

---

### Edge Cases

- What happens when a session prompt generates no combat encounters?
  - The `enemies/` folder is not created; DM notes and session document are still generated
- How does the system handle very long session names that exceed filesystem limits?
  - Session folder names are truncated to a reasonable length (50 characters max) with a hash suffix for uniqueness
- What happens when the user specifies `--output` with a path containing invalid characters?
  - System sanitizes the path, removing or replacing invalid characters, and notifies the user of the adjustment
- How does the system handle enemies that don't have official stat blocks?
  - System invokes `/dnd-npc` workflow to generate appropriate stat blocks matching the session's theme and CR requirements

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST create a uniquely named subfolder within `sessions/` for each generated session
- **FR-002**: System MUST generate the main session document as `session.md` within the session subfolder
- **FR-003**: System MUST create an `enemies/` subfolder containing stat blocks for all unique enemies referenced in combat encounters
- **FR-004**: System MUST generate enemy stat blocks in markdown format with standard 5E stat block structure, using cached data when available and theme-appropriate, or invoking `/dnd-npc` workflow for custom generation when needed
- **FR-005**: System MUST generate a `dm-notes.md` file containing DM-only setting information, NPC backgrounds, and secret details
- **FR-006**: System MUST derive folder names from session prompts or custom output names using slug format (lowercase, hyphens, no special characters)
- **FR-007**: System MUST handle naming conflicts by appending version numbers to folder names
- **FR-008**: System MUST omit the `enemies/` folder when a session contains no combat encounters
- **FR-009**: System MUST include all DM-relevant flavor content (location history, NPC motivations, hidden information) in `dm-notes.md` rather than the main session document
- **FR-010**: System MUST maintain internal consistency between session document enemy references and stat block filenames in the `enemies/` folder
- **FR-011**: System MUST support the existing `--output` parameter to customize the session folder name

### Key Entities

- **Session Folder**: Top-level container for all session content, located within `sessions/` directory
- **Session Document**: Primary session content file (`session.md`) containing encounter sequence, timing, and player-facing information
- **Enemies Folder**: Subfolder (`enemies/`) containing individual stat block files for combat encounters
- **Enemy Stat Block**: Individual markdown file containing complete 5E creature statistics for a single enemy type
- **DM Notes Document**: Supplementary file (`dm-notes.md`) containing background information, secrets, and DM preparation materials
- **Session Index**: Optional navigation file listing all session components with links

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of generated sessions create a dedicated subfolder within `sessions/` rather than loose files
- **SC-002**: 100% of sessions with combat encounters include an `enemies/` folder with stat blocks for all unique enemy types
- **SC-003**: 100% of generated sessions include a separate `dm-notes.md` file with at least 3 categories of DM-only information
- **SC-004**: DMs can run a session using only the generated folder contents without referencing external monster sources
- **SC-005**: Session folder names are filesystem-safe and URL-safe (no spaces or special characters)
- **SC-006**: 0% of sessions create empty `enemies/` folders (folder omitted when no combat encounters exist)

## Assumptions

- This specification extends the existing `/dnd-session` command functionality defined in specs 008 and 009
- Enemy stat blocks follow standard 5E formatting conventions established by the `/dnd-npc` workflow
- The session design guide and location flavor functionality remain the source of truth for session content generation
- Existing session generation logic is refactored to output to the new folder structure rather than terminal or single file
- DM notes complement rather than duplicate content from the session document and location flavor text
- The `--quick` flag behavior may output to terminal without folder creation (existing behavior preserved)

## Out of Scope

- Automatic compression or archiving of session folders
- Version control integration (git commits for each session)
- Session folder templates for different adventure types
- Cross-session continuity tracking (campaign management)
- PDF export or print-formatted output generation

## Dependencies

- Requires existing `/dnd-session` command implementation (spec 008) as foundation
- Requires session location and flavor implementation (spec 009) for DM notes content
- Integrates with `/dnd-npc` workflow (spec 003) for generating custom enemy stat blocks when cached/generic data is insufficient
