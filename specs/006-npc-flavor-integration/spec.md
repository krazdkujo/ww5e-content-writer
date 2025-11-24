# Feature Specification: NPC Flavor Integration

**Feature Branch**: `006-npc-flavor-integration`
**Created**: 2025-11-23
**Status**: Draft
**Input**: User description: "When a user uses /dnd-npc the output should include flavor and when the player says to create or include specific abilities or flavor it needs to be integrated into the final version."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Automatic Flavor Generation (Priority: P1)

A dungeon master generates an NPC using /dnd-npc and receives a complete stat block that includes not just mechanical values (AC, HP, abilities) but also narrative flavor text describing the creature's appearance, behavior, and personality. The flavor is automatically generated without requiring additional commands or tools.

**Why this priority**: This is the core value proposition - delivering immediately usable NPCs that DMs can drop into their game without additional writing. Currently, /dnd-npc produces mechanical stat blocks that require separate flavor generation using /dnd-flavor, creating friction in the DM workflow.

**Independent Test**: Can be fully tested by running /dnd-npc with any parameters and verifying the output includes both mechanical stat blocks AND flavor sections (appearance, behavior, personality) in a single markdown file.

**Acceptance Scenarios**:

1. **Given** a DM runs /dnd-npc with party level 5 and size 4, **When** the NPC is generated, **Then** the output file includes mechanical stats (AC, HP, abilities) AND flavor text (appearance, behavior, personality)
2. **Given** a generated NPC named "Goblin Shaman", **When** the DM views the output file, **Then** they see a description of the goblin's physical appearance (height, clothing, distinguishing features)
3. **Given** a generated NPC, **When** the DM reads the behavior section, **Then** they understand how the creature acts in combat and non-combat situations
4. **Given** a DM specifies a setting (--setting "Gothic Horror"), **When** the NPC is generated, **Then** the flavor text reflects the tone and themes of that setting

---

### User Story 2 - Custom Abilities and Flavor Integration (Priority: P1)

A dungeon master wants to create an NPC with specific custom abilities or flavor elements (e.g., "a goblin shaman who can summon fire elementals" or "a vampire with a tragic backstory"). They provide these specifications when running /dnd-npc, and the system integrates the custom elements into both the mechanical stat block and the narrative flavor.

**Why this priority**: This is critical for DM creative control. Many NPCs require unique abilities or narrative hooks that distinguish them from generic stat blocks. Without this, DMs must manually edit generated files or abandon the tool for important NPCs.

**Independent Test**: Can be tested by running /dnd-npc with custom ability descriptions (e.g., --abilities "can summon fire elementals, immune to fire damage") and verifying both the stat block includes the mechanics AND the flavor text references these abilities narratively.

**Acceptance Scenarios**:

1. **Given** a DM runs /dnd-npc with custom abilities specified (--abilities "can turn invisible, telepathic communication"), **When** the NPC is generated, **Then** the stat block includes game mechanics for these abilities (action descriptions, save DCs, durations)
2. **Given** custom abilities are specified, **When** the flavor text is generated, **Then** the appearance and behavior sections reference how the creature uses these abilities (e.g., "shimmers when about to vanish", "whispers directly into minds")
3. **Given** a DM provides custom flavor text (--flavor "ancient warrior seeking redemption"), **When** the NPC is generated, **Then** the personality and behavior sections incorporate this narrative theme
4. **Given** both mechanical abilities and custom flavor are provided, **When** the output is generated, **Then** the mechanical and narrative elements are coherent and complement each other

---

### User Story 3 - Flavor Override and Refinement (Priority: P2)

A dungeon master generates an NPC and wants to regenerate it with different flavor while keeping the same mechanical stats, or wants to manually specify particular flavor elements while accepting auto-generated content for the rest. The system supports partial customization without requiring full rewrites.

**Why this priority**: DMs often need to tweak one aspect of an NPC without regenerating everything. This enables iterative refinement and experimentation with different narrative approaches for the same mechanical foundation.

**Independent Test**: Can be tested by generating an NPC, then regenerating with --keep-mechanics and --flavor "new description" to verify the stats remain identical while flavor changes.

**Acceptance Scenarios**:

1. **Given** an existing NPC has been generated (space-dinosaur v1), **When** the DM runs /dnd-npc with --regenerate and --flavor "cunning pack hunter", **Then** a new version (v2) is created with identical mechanics but updated flavor
2. **Given** a DM wants to specify only appearance (--appearance "scarred and battle-worn"), **When** the NPC is generated, **Then** the appearance section uses the custom text while behavior and personality are auto-generated
3. **Given** an NPC with auto-generated flavor, **When** the DM views the output, **Then** they see clear markers indicating which sections can be customized (e.g., section headers with "customizable")
4. **Given** a DM provides conflicting flavor and abilities (--abilities "fire breath" but --flavor "water elemental"), **When** validation occurs, **Then** the system warns about the inconsistency and asks for clarification

---

### Edge Cases

- What happens when custom abilities are specified but are mechanically unbalanced for the calculated CR? (System should warn but allow generation)
- What happens when flavor text conflicts with the creature type or size? (e.g., "towering giant" for a Small creature)
- What happens when the setting parameter conflicts with custom flavor? (e.g., --setting "Lighthearted" but --flavor "grimdark torturer")
- What happens when very long custom flavor text exceeds reasonable description length?
- What happens when no setting is specified but highly thematic abilities are provided? (Should the system infer a tone?)
- What happens when regenerating flavor for an existing NPC that already has custom abilities?
- What happens when the auto-generated flavor introduces elements forbidden by a setting's content policy?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST automatically generate flavor text (appearance, behavior, personality) for every NPC created via /dnd-npc without requiring separate commands
- **FR-002**: System MUST include flavor sections in the primary NPC markdown file alongside mechanical stat blocks, creating a single complete document
- **FR-003**: System MUST support --abilities parameter for specifying custom abilities that are integrated into both stat block mechanics and flavor text
- **FR-004**: System MUST support --flavor parameter for specifying custom narrative elements (backstory, personality, motivations) that are woven into behavior and personality sections
- **FR-005**: System MUST support --appearance parameter for specifying custom physical descriptions
- **FR-006**: System MUST support --setting parameter to apply tone-appropriate flavor (e.g., "Gothic Horror", "Lighthearted Fantasy")
- **FR-007**: System MUST validate that custom abilities are mechanically coherent and balanced for the target CR, displaying warnings for imbalances
- **FR-008**: System MUST ensure custom flavor text is consistent with mechanical parameters (type, size, alignment)
- **FR-009**: System MUST support --regenerate flag to create new versions of existing NPCs with modified flavor while preserving mechanics
- **FR-010**: System MUST support --keep-mechanics flag (used with --regenerate) to preserve all mechanical values while regenerating only flavor
- **FR-011**: System MUST integrate custom abilities into auto-generated flavor (e.g., if ability is "fire breath", appearance might mention "smoke curling from nostrils")
- **FR-012**: System MUST provide clear section markers in output indicating customizable sections
- **FR-013**: System MUST validate that setting tone and custom flavor are not contradictory, warning users of conflicts
- **FR-014**: System MUST ensure auto-generated flavor complies with setting content policies when --setting is specified
- **FR-015**: System MUST display generation summary showing which sections were customized vs. auto-generated
- **FR-016**: System MUST preserve source citations when flavor is applied to mechanically-sourced content

### Key Entities

- **NPC Complete Document**: Single markdown file containing mechanical stat block, flavor sections (appearance, behavior, personality), custom abilities, and metadata
- **Custom Abilities**: User-specified abilities with both mechanical implementations (game stats) and narrative descriptions (how they manifest)
- **Flavor Elements**: Narrative components including appearance (physical description), behavior (combat and non-combat actions), and personality (motivations, speech patterns, goals)
- **Setting Tone**: Campaign-specific thematic constraints that influence flavor generation (tone descriptors, voice guidelines, forbidden elements)
- **Flavor-Mechanics Mapping**: Relationships between custom abilities and their narrative manifestations in flavor text

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of NPCs generated via /dnd-npc include flavor sections without requiring additional commands
- **SC-002**: Users can generate a complete, game-ready NPC (mechanics and flavor) in under 60 seconds from command invocation
- **SC-003**: Custom abilities specified via --abilities appear in both stat block mechanics and flavor text with consistent descriptions
- **SC-004**: Generated flavor text is consistent with mechanical parameters (type, size, alignment) in 95% of generations
- **SC-005**: Setting tone is correctly applied to auto-generated flavor when --setting is specified
- **SC-006**: Users can regenerate NPC versions with modified flavor while preserving mechanics without manual file editing
- **SC-007**: Custom flavor elements (--flavor, --appearance) are seamlessly integrated with auto-generated sections in 90% of generations
- **SC-008**: Balance warnings are displayed when custom abilities would cause CR variance exceeding 0.5
