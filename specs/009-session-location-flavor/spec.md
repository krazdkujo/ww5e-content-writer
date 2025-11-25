# Feature Specification: Session Location and Encounter Flavor

**Feature Branch**: `009-session-location-flavor`
**Created**: 2025-11-24
**Status**: Draft
**Input**: User description: "Update /dnd-session to include location information for each setting, and each encounter should have flavor for the room/encounter for the DM to read. Avoid generic naming conventions like naming a water elemental 'Splash'. Be more creative."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Location Details for Session Setting (Priority: P1)

A Dungeon Master wants generated sessions to include rich location descriptions for the overall setting and each specific encounter area. When the DM receives the session outline, they should have enough environmental detail to describe each location to players without additional preparation.

**Why this priority**: Location information is foundational context that every encounter builds upon. Without it, the DM must improvise all environmental details, reducing the session generator's value.

**Independent Test**: Can be fully tested by invoking `/dnd-session "The party explores a sunken temple to retrieve a cursed artifact"` and verifying the output includes an overall location description plus specific area details for each encounter (e.g., "The Flooded Antechamber," "The Collapsed Shrine Hall").

**Acceptance Scenarios**:

1. **Given** the user invokes `/dnd-session` with a setting-based prompt, **When** the session is generated, **Then** the output includes an overall location description covering atmosphere, sensory details, and notable features.
2. **Given** a session contains multiple encounters, **When** each encounter is output, **Then** each includes a specific area name and environmental description distinct from other areas.
3. **Given** the user provides a generic prompt like "dungeon crawl," **When** the session is generated, **Then** the system creates a cohesive themed location with internally consistent area names and descriptions.

---

### User Story 2 - Encounter Flavor Text for DMs (Priority: P1)

A Dungeon Master wants each encounter to include read-aloud flavor text they can present to players. This text should establish mood, describe what characters perceive, and create dramatic tension appropriate to the encounter type.

**Why this priority**: DM-ready flavor text is explicitly requested and directly addresses the core need for encounter descriptions that can be read during play.

**Independent Test**: Can be fully tested by generating a session and verifying each encounter contains a clearly marked "Read Aloud" or "Flavor Text" section with 2-4 sentences of descriptive prose suitable for reading to players.

**Acceptance Scenarios**:

1. **Given** the session is generated, **When** reviewing any encounter, **Then** a distinct flavor text section exists with prose written in second person ("You see...", "The air grows cold as you...").
2. **Given** a combat encounter is generated, **When** viewing its flavor text, **Then** the text describes the scene and enemy presence without revealing mechanical information (no HP, AC, or explicit CR).
3. **Given** a non-combat encounter is generated, **When** viewing its flavor text, **Then** the text establishes the situation and any NPCs/obstacles without spoiling solutions.

---

### User Story 3 - Creative Entity Naming (Priority: P2)

A Dungeon Master wants enemies, NPCs, and notable entities in generated sessions to have evocative, setting-appropriate names rather than generic descriptors. Names should suggest personality or purpose without being cartoonish or breaking immersion.

**Why this priority**: Creative naming significantly improves immersion and distinguishes the generated content from placeholder text, but the core location and flavor functionality must work first.

**Independent Test**: Can be tested by generating a session involving elemental creatures and verifying they have names like "Surging Tide" or "The Drowned Herald" rather than "Splash" or "Water Elemental 1."

**Acceptance Scenarios**:

1. **Given** a session includes elemental creatures, **When** names are assigned, **Then** names evoke the element's nature through metaphor or description (e.g., "Cindermaw" for fire, "Hollowgust" for air).
2. **Given** a session includes humanoid enemies, **When** named individuals appear, **Then** names fit the setting's cultural context and sound like plausible fantasy names.
3. **Given** a session includes unnamed minions or groups, **When** referenced in text, **Then** they receive evocative group descriptors (e.g., "the Ashen Cloaks" rather than "cultists").

---

### User Story 4 - Location Transitions (Priority: P3)

A Dungeon Master wants the session outline to describe how areas connect and how the party might travel between encounter locations, maintaining narrative flow throughout the session.

**Why this priority**: Transitions enhance session flow but are supplementary to the core location and encounter descriptions.

**Independent Test**: Can be tested by generating a multi-encounter session and verifying transitions between encounters describe travel method, distance/time, and any notable features along the route.

**Acceptance Scenarios**:

1. **Given** a session has sequential encounters, **When** moving between encounters, **Then** a brief transition description connects the areas logically.
2. **Given** encounters are in different parts of a location, **When** viewing transitions, **Then** the path described is consistent with the overall location layout.

---

### Edge Cases

- What happens when the prompt specifies a location type the system cannot theme coherently?
  - System generates a best-effort location with clear thematic elements, noting any assumptions made
- How does the system handle very short sessions (1-2 encounters)?
  - Location descriptions remain complete; flavor text scales appropriately for fewer encounters
- What happens when the user requests a modern or sci-fi setting outside standard fantasy?
  - System adapts naming conventions and descriptions to match the requested aesthetic while maintaining D&D 5E mechanical compatibility
- How does the system avoid repetitive descriptions across encounters?
  - Each area description emphasizes different sensory details and environmental features

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST generate an overall location overview for every session, including setting name, atmosphere, and 3-5 notable environmental features
- **FR-002**: System MUST generate a unique area name and description for each encounter in the session
- **FR-003**: System MUST include a "Read Aloud" flavor text section for each encounter, written in second person, 2-4 sentences in length
- **FR-004**: System MUST generate creative names for significant enemies and NPCs that reflect their nature, role, or background
- **FR-005**: System MUST avoid generic naming patterns (e.g., "[Element] [Creature]", "Guard 1", simple adjective-noun combinations like "Splash" or "Frosty")
- **FR-006**: System MUST include brief transition descriptions between sequential encounters when multiple encounters exist
- **FR-007**: System MUST ensure location descriptions include sensory details (sight, sound, smell, texture) appropriate to the setting
- **FR-008**: System MUST maintain thematic consistency between the overall location and individual area descriptions
- **FR-009**: System MUST differentiate flavor text from mechanical encounter information through clear formatting (headers, blocks, or other visual separation)
- **FR-010**: System MUST generate area names that are memorable and distinct within a single session (no repeated names)

### Key Entities

- **Location Overview**: Top-level description of the session's primary setting, including atmosphere, history hints, and environmental hazards
- **Encounter Area**: Specific location within the overall setting where an encounter occurs, with unique name and description
- **Flavor Text**: DM-readable prose describing what characters perceive upon entering an area or initiating an encounter
- **Named Entity**: Any creature, NPC, or significant object given a proper name rather than a generic descriptor
- **Transition**: Brief narrative connecting two encounter areas, describing travel and environmental changes

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of generated sessions include an overall location overview with at least 3 distinct environmental features
- **SC-002**: 100% of encounters include a unique area name and environmental description
- **SC-003**: 100% of encounters include flavor text that can be read aloud (2-4 sentences, second person)
- **SC-004**: 0% of named creatures use single-word generic names or simple "[Adjective] [Noun]" patterns
- **SC-005**: Named entities in a session have names that a test reader rates as "fitting the setting" at least 80% of the time
- **SC-006**: DMs can run the generated session without needing to create additional location descriptions

## Assumptions

- This specification extends the existing `/dnd-session` command functionality defined in spec 008
- The session design guide at `guides/session-design-guide.md` remains the source of truth for encounter structure and pacing
- Location and flavor content supplements rather than replaces existing session output (timing, intensity curve, etc.)
- Default fantasy setting conventions apply unless the user specifies otherwise in their prompt
- Named entity generation follows similar patterns to existing `/dnd-npc` command naming conventions
- Flavor text is intended for DM reading and may contain information not immediately obvious to player characters

## Out of Scope

- Procedural map generation or visual layouts
- Full location stat blocks or detailed environmental mechanics (beyond what appears in encounter descriptions)
- Voice acting notes or dramatic reading guidance
- Localization or translation of generated content
- Custom naming convention configuration by users

## Dependencies

- Requires existing `/dnd-session` command implementation (spec 008) as foundation
- Should integrate with existing naming patterns from `/dnd-npc` command for consistency
