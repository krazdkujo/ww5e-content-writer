# Feature Specification: Interactive NPC Creation Command

**Feature Branch**: `003-npc-slash-command`
**Created**: 2025-11-20
**Status**: Draft
**Input**: User description: "create a slash command for creating an NPC using the NPC creation workflow deterministically. It should ask questions, take inputs, create the NPC, put it in the folder, and clean up un-needed files that were created"

## Clarifications

### Session 2025-11-20

- Q: When a DM provides a direct CR value, should party size and level be completely optional (not asked at all in interactive mode), or should they still be captured for metadata/tracking purposes even though they don't affect CR calculation? → A: Party data completely skipped when CR provided (streamlined workflow)
- Q: What should be the default encounter difficulty when a DM provides party information but doesn't specify difficulty level? → A: Medium (balanced challenge, standard encounter)
- Q: What should be the default party size when a DM chooses party-based CR calculation but doesn't specify party size? → A: 4 players (standard D&D party size)
- Q: What should the system do if the sources/enemies/ directory doesn't exist when generating an NPC? → A: Automatically create directory structure (seamless UX)
- Q: When a DM generates an NPC with a name that already exists, should it create a new version of that NPC (v2, v3, etc. in the same folder) or treat it as a separate NPC (new folder with same name)? → A: Separate NPC with disambiguated slug (goblin-shaman-2, goblin-shaman-3)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Quick NPC Generation for Party Encounters (Priority: P1)

A dungeon master needs to quickly generate a balanced NPC. They can provide either (1) party information (level and size) for automatic CR calculation, or (2) a direct CR value if they already know what challenge rating they want. Either path produces a complete, balanced NPC stat block without manual calculations.

**Why this priority**: This is the core value proposition - enabling rapid NPC creation with minimal input. DMs need this functionality to keep sessions moving and reduce prep time. Supporting both party-based and direct CR workflows accommodates different use cases (boss encounters vs. targeted CR needs).

**Independent Test**: Can be fully tested by running the command with either (1) party information (level and size) to verify automatic CR calculation, or (2) direct CR specification, confirming a complete NPC is generated in both cases and files are created in the correct location.

**Acceptance Scenarios**:

1. **Given** a DM preparing for a level 5 party of 4 players, **When** they run the NPC creation command with party level 5 and size 4, **Then** the system generates an NPC with appropriate CR (approximately 5 for medium difficulty) and saves it to the proper file location
2. **Given** a DM wants a CR 3 NPC directly, **When** they run the command with CR 3 specified (without party data), **Then** the system generates an NPC with CR 3 and does not prompt for party information
3. **Given** the NPC has been generated, **When** the DM views the output, **Then** they see the NPC name, CR, HP, AC, and file path where it was saved
4. **Given** a DM wants to generate another NPC with the same name, **When** the command is run again with the same name (e.g., "Goblin Shaman"), **Then** the system creates a new separate NPC folder with a disambiguated slug (goblin-shaman-2) to avoid conflicts

---

### User Story 2 - Customized NPC Creation with Theme (Priority: P2)

A dungeon master wants to create a themed NPC for their campaign (e.g., "Steampunk Vampire" or "Goblin Shaman") and needs to specify characteristics like creature type, size, alignment, and name while still getting balanced stats.

**Why this priority**: After basic generation works, DMs need customization to fit NPCs into their campaign world and narrative. This adds creative control while maintaining mechanical balance.

**Independent Test**: Can be tested by running the command with custom parameters (name, creature type, size, alignment, campaign setting) and verifying the generated NPC reflects those choices while maintaining balance.

**Acceptance Scenarios**:

1. **Given** a DM wants a Small humanoid goblin shaman, **When** they specify name "Goblin Shaman", type "humanoid", size "Small", and CR 3, **Then** the system generates an NPC matching those specifications with appropriate stats
2. **Given** a themed campaign setting (e.g., "Gothic Horror"), **When** the DM provides the setting name, **Then** the NPC's flavor and characteristics align with that theme while preserving mechanical accuracy
3. **Given** custom creature characteristics, **When** the NPC is generated, **Then** all specified attributes appear correctly in the stat block (name, type, size, alignment)

---

### User Story 3 - Interactive Question-Based Workflow (Priority: P3)

A dungeon master unfamiliar with command-line arguments wants a guided experience where the system asks questions one at a time to gather the information needed for NPC creation. The first question determines whether to use party-based CR calculation or direct CR specification.

**Why this priority**: This improves accessibility for less technical users, but the core functionality (P1 and P2) can work without it using direct parameters.

**Independent Test**: Can be tested by running the command in interactive mode, answering each question, and verifying the generated NPC matches the provided answers. Test both paths: party-based and direct CR.

**Acceptance Scenarios**:

1. **Given** a DM runs the command without parameters, **When** the system starts, **Then** it first asks whether to provide party information or direct CR, then asks appropriate follow-up questions based on the choice
2. **Given** the DM chooses party-based generation, **When** answering questions, **Then** the system asks for party size, level, and optionally difficulty (defaulting to medium if skipped)
3. **Given** the DM chooses direct CR, **When** answering questions, **Then** the system asks for CR value (but not party size or level)
4. **Given** optional questions (name, type, size, difficulty), **When** the DM skips them by pressing Enter, **Then** the system uses sensible defaults (medium difficulty, Medium size, humanoid type) and continues

---

### Edge Cases

- What happens when party level is outside valid range (1-20)?
- What happens when party size is unusually large (8+ players) or small (1 player)?
- What happens when custom abilities or characteristics would create an unbalanced NPC (CR variance too high)?
- What happens if temporary files cannot be cleaned up due to file system permissions?
- What happens if directory creation fails due to file system permissions or disk space?
- What happens if the user provides both party data (level/size) and direct CR simultaneously? (System should reject as conflicting input methods)
- What happens in interactive mode if neither party data nor CR path is chosen?
- What happens when slug disambiguation exceeds a reasonable limit (e.g., goblin-shaman-100)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a command interface that accepts parameters for NPC generation
- **FR-002**: System MUST support two alternative CR specification methods: (1) automatic CR calculation based on party size, party level, and encounter difficulty, OR (2) direct CR value specification
- **FR-003**: System MUST NOT require party information when CR is specified directly, streamlining the workflow for targeted CR generation
- **FR-004**: System MUST generate complete D&D 5E stat blocks including name, type, size, alignment, AC, HP, ability scores, and actions
- **FR-005**: System MUST save generated NPCs to a structured file location (sources/enemies/{slug}/) with version tracking, automatically creating the directory structure if it doesn't exist
- **FR-006**: System MUST handle name collisions by creating separate NPCs with disambiguated slugs (goblin-shaman, goblin-shaman-2, goblin-shaman-3), with each NPC folder maintaining its own versioned files (v1.md, v2.md, etc.) for regeneration tracking
- **FR-007**: System MUST maintain metadata files tracking generation parameters and version history
- **FR-008**: System MUST clean up any temporary files created during generation automatically
- **FR-009**: System MUST display generation results including NPC stats, file paths, and any balance warnings
- **FR-010**: System MUST support customization parameters including name, creature type, size, alignment, and campaign setting
- **FR-011**: System MUST validate generated NPCs for balance and display warnings if CR variance exceeds acceptable thresholds
- **FR-012**: System MUST integrate with existing deterministic enemy generation workflow
- **FR-013**: System MUST support both quick mode (all parameters provided) and interactive mode (questions asked sequentially)
- **FR-014**: System MUST provide default values for optional parameters (party size defaults to 4 players, encounter difficulty defaults to "medium" when party information is provided)
- **FR-015**: System MUST validate user inputs for party level (1-20), party size (1-8), and CR (0-30)
- **FR-016**: System MUST reject requests that provide both party information and direct CR simultaneously, treating them as conflicting input methods
- **FR-017**: System MUST detect existing slug directories and automatically append numeric suffixes (-2, -3, etc.) to create unique slugs when name collisions occur

### Key Entities

- **NPC Stat Block**: Complete D&D 5E stat block with name, type, size, alignment, armor class, hit points, ability scores, actions, and challenge rating
- **Party Profile**: Information about the player party including size, average level, difficulty preference, and optional composition details
- **Generation Metadata**: Tracking information including version number, generation timestamp, input parameters, output metrics, and warnings
- **Version History**: Record of all generated versions of an NPC with timestamps and file paths

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can generate a balanced NPC in under 30 seconds from command invocation to file creation
- **SC-002**: Generated NPCs have CR values within 1 point of the target CR for 95% of generations
- **SC-003**: All generated files follow the proper directory structure (sources/enemies/{slug}/v{version}.md)
- **SC-004**: No temporary files remain after generation completes (100% cleanup success rate)
- **SC-005**: Users can successfully generate NPCs without reading documentation (for interactive mode)
- **SC-006**: Name collisions are handled correctly by creating separate NPCs with unique slugs, without overwriting existing NPCs
- **SC-007**: Balance warnings are displayed when CR variance exceeds 0.5, enabling users to identify potentially unbalanced NPCs
- **SC-008**: Command completes successfully with minimal input (either party level/size OR direct CR in quick mode)
