# Feature Specification: Enemy Generator Agent

**Feature Branch**: `002-enemy-generator`
**Created**: 2025-11-20
**Status**: Draft
**Input**: User description: "Create an agent who's role it is to create a custom enemy using the CR rules for the players and ensure it is balanced for gameplay when needed."

## Clarifications

### Session 2025-11-20

- Q: How should templates for enemy generation work (pre-saved reusable vs. per-request fields vs. hybrid)? → A: Template in prompt, else default
- Q: What output format should generated enemy stat blocks use? → A: Markdown formatted stat block matching D&D 5E style
- Q: What should the default theme document contain and where is it located? → A: Settings section, referenced always
- Q: How should the agent handle invalid or overpowered custom abilities in templates? → A: Include as-written, warn, player decides
- Q: Should generated enemies be persisted, and if so, how? → A: Version history, own sources subfolder

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate Balanced Enemy for Party (Priority: P1)

A Dungeon Master needs a custom enemy that is appropriately challenging for their party's composition and level. They provide basic parameters (party size, average level, desired difficulty) and receive a complete, balanced enemy stat block.

**Why this priority**: This is the core functionality - generating a single balanced enemy is the minimum viable feature that delivers immediate value to DMs.

**Independent Test**: Can be fully tested by requesting an enemy for a standard 4-person level 5 party and verifying the resulting stat block has appropriate CR, hit points, damage output, and abilities that match D&D 5E balance guidelines.

**Acceptance Scenarios**:

1. **Given** a party of 4 level-5 adventurers, **When** the DM requests a medium-difficulty enemy, **Then** the agent generates an enemy with CR 5 that follows WotC's CR calculation guidelines
2. **Given** a party composition (2 fighters, 1 wizard, 1 cleric), **When** the DM requests an enemy, **Then** the generated enemy has abilities and resistances that create tactical variety without hard-countering the party
3. **Given** party level and size, **When** the agent calculates appropriate stats, **Then** the enemy's offensive CR and defensive CR average to within 1 of the target CR per DMG guidelines

---

### User Story 2 - Customize Enemy Theme and Abilities (Priority: P2)

A Dungeon Master wants to create a thematic enemy that fits their campaign narrative while remaining balanced. They can optionally provide a template with theme details, custom ability suggestions, and notes. The agent always references the project's default theme document from the settings section during generation, using custom templates to override or enhance the default guidance. The agent generates appropriate abilities, resistances, and flavor based on this combined input.

**Why this priority**: Thematic customization adds creative value and makes generated enemies feel unique, but the system can deliver value with generic balanced enemies first.

**Independent Test**: Request a "lightning elemental striker" with a template specifying "lightning damage focus, teleportation ability, vulnerable to water" for a level 8 party and verify the enemy has lightning-themed abilities, appropriate damage types, and thematic resistances while maintaining proper CR balance.

**Acceptance Scenarios**:

1. **Given** a template with theme specifications (e.g., "fire elemental tank" with fire immunity, slam attack, heat aura), **When** the agent generates the enemy, **Then** abilities, damage types, and resistances align with both the template's theme guidance and the settings document baseline
2. **Given** no template is provided, **When** the agent generates the enemy, **Then** it references the project's default theme document from settings to guide all thematic elements
3. **Given** a template with conflicting requirements (e.g., "stealthy but heavily armored"), **When** the agent processes the request, **Then** it resolves conflicts by prioritizing the most impactful theme elements and noting trade-offs in the output
4. **Given** a template with custom ability suggestions (including potentially overpowered or invalid ones), **When** the agent generates the enemy, **Then** requested abilities are included as-written with warnings about any balance concerns or non-standard mechanics, allowing the DM to decide whether to use them

---

### User Story 3 - Validate Existing Enemy Balance (Priority: P3)

A Dungeon Master has created a custom enemy manually and wants to verify it's balanced for their party. They submit the enemy's stats and receive feedback on whether it's too weak, too strong, or appropriately balanced, with specific suggestions for adjustments.

**Why this priority**: Validation of existing enemies is useful but less critical than generation - DMs can use external tools or manual calculations for this.

**Independent Test**: Submit an intentionally over-powered enemy (CR 10 damage with CR 5 defenses) and verify the agent identifies the imbalance and suggests specific stat adjustments.

**Acceptance Scenarios**:

1. **Given** a manually-created enemy stat block, **When** the DM requests validation, **Then** the agent calculates the actual CR using DMG guidelines and compares it to the stated CR
2. **Given** an imbalanced enemy (e.g., too much damage for its CR), **When** validation occurs, **Then** the agent identifies specific over-budget elements and suggests numerical adjustments
3. **Given** a balanced enemy, **When** validation completes, **Then** the agent confirms the CR is accurate and highlights any edge cases or special considerations

---

### User Story 4 - Adjust Enemy for Encounter Context (Priority: P4)

A Dungeon Master wants to scale an enemy up or down to fit different encounter contexts (solo boss fight vs. one of many minions, or adjusting for party circumstances like being low on resources).

**Why this priority**: Contextual scaling adds polish but most DMs can manually adjust hit points and damage for basic scaling needs.

**Independent Test**: Take a CR 5 enemy and request it be scaled up for a solo boss encounter against a level 5 party, verifying legendary actions/resistances are added and CR increases appropriately.

**Acceptance Scenarios**:

1. **Given** an enemy and "solo boss" context, **When** scaling is applied, **Then** the agent adds legendary actions, resistances, or lair actions to make a single enemy encounter challenging
2. **Given** an enemy and "one of many" context, **When** scaling is applied, **Then** hit points and damage are reduced to CR-appropriate minion levels
3. **Given** party status (e.g., "low resources, no long rest"), **When** encounter difficulty is adjusted, **Then** enemy CR is effectively reduced to account for party disadvantage

---

### Edge Cases

- What happens when the party composition is highly unusual (e.g., all rogues, or single player)?
- How does the system handle requests for CR 0 enemies or CR 30+ mythic enemies?
- What happens if the DM requests contradictory requirements (e.g., "CR 5 with 300 hit points")?
- How does the agent handle homebrew or non-standard party abilities that might affect balance?
- What if the requested theme is extremely vague (e.g., "something interesting")?
- How does the system handle legendary creatures vs standard creatures at the same CR?
- What happens when a template includes custom abilities that are completely game-breaking (e.g., "instant kill all creatures within 1 mile")?
- How should the agent handle custom abilities that reference non-existent D&D mechanics or homebrew systems?
- What happens if the sources subfolder doesn't exist when trying to save an enemy?
- How should the system handle version conflicts if multiple enemies with the same name are generated?
- What is the maximum number of versions to retain in history before cleanup is needed?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Agent MUST calculate Challenge Rating (CR) using the formulas and tables from the Dungeon Master's Guide (defensive CR based on AC/HP, offensive CR based on attack bonus/damage per round)
- **FR-002**: Agent MUST accept party parameters including: party size (1-8 players), average party level (1-20), desired encounter difficulty (easy/medium/hard/deadly per DMG encounter building rules)
- **FR-003**: Agent MUST generate enemy stat blocks including: name, size, type, alignment, armor class, hit points, speed, ability scores (STR/DEX/CON/INT/WIS/CHA), saving throws, skills, damage resistances/immunities, condition immunities, senses, languages, challenge rating, and abilities
- **FR-004**: Agent MUST ensure offensive capabilities (attack bonus, damage per round) match the target CR within the tolerance ranges specified in DMG Chapter 9
- **FR-005**: Agent MUST ensure defensive capabilities (AC, HP, saving throws) match the target CR within DMG tolerances
- **FR-006**: Agent MUST balance special abilities and features against the creature's statistical budget for its CR (e.g., powerful abilities offset by lower HP or AC)
- **FR-007**: Agent MUST accept optional template input containing theme details, custom ability suggestions, and notes that guide enemy generation
- **FR-008**: Agent MUST reference the project's default theme document from the settings section at all times during content creation, using it as baseline guidance when no custom template is provided
- **FR-009**: Agent MUST include template-specified custom abilities as-written, even if they are mechanically invalid or unbalanced, and provide warnings about balance concerns or non-standard mechanics, allowing the player to decide whether to use them
- **FR-010**: Agent MUST validate that generated enemies follow D&D 5E rules for stat block structure and ability formatting
- **FR-011**: Agent MUST output enemy stat blocks in markdown format matching official D&D 5E stat block style (human-readable, VTT-compatible)
- **FR-012**: Agent MUST provide clear output indicating whether an enemy is balanced, over-tuned, or under-tuned for the specified party and encounter difficulty
- **FR-013**: Agent MUST explain balance decisions when enemy stats deviate from standard CR guidelines (e.g., "AC is higher than typical for CR 5 to compensate for lower hit points")
- **FR-014**: Agent MUST support validation mode where existing enemy stat blocks can be analyzed for balance against party parameters
- **FR-015**: Agent MUST identify when party composition creates specific vulnerabilities or advantages and factor this into balance recommendations
- **FR-016**: Agent MUST save generated enemies to a dedicated folder inside the sources directory with version history tracking
- **FR-017**: Agent MUST maintain version history for generated enemies, allowing users to track iterations and rollback to previous versions

### Key Entities

- **Enemy Stat Block**: Complete D&D 5E creature statistics including all standard stat block components (defenses, offenses, abilities, traits). Represents the final output of the generation process. Saved as markdown files in the sources directory.
- **Party Profile**: Characteristics of the adventuring party including size, level distribution, class composition. Used as the baseline for balance calculations.
- **Enemy Generation Template**: Optional input containing theme details (e.g., "fire elemental", "undead"), custom ability suggestions, and notes. Passed as part of the agent prompt to guide thematic enemy generation while maintaining CR balance.
- **Default Theme Document**: Located in the project settings section. Contains baseline theme guidance that is referenced at all times during content creation. Ensures consistent thematic baseline across all enemy generation requests.
- **Challenge Rating Parameters**: The calculated offensive and defensive CR components, including the specific metrics that determine them (attack bonus, damage per round, AC, HP, saving throw modifiers). Used to ensure mathematical balance.
- **Balance Assessment**: Evaluation of an enemy's appropriateness for a given party, including CR accuracy, encounter difficulty classification, and specific areas of concern or strength.
- **Enemy Version History**: Tracking system for generated enemy iterations stored in a dedicated subfolder within sources. Allows users to view previous versions of enemies and rollback changes when needed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Generated enemies have calculated CR values that match DMG guidelines within +/- 0.5 CR (verified by manual calculation using DMG formulas)
- **SC-002**: 90% of generated enemies for "medium difficulty" encounters result in encounters that consume 20-30% of party resources per DMG encounter building guidelines
- **SC-003**: Agent generates complete, rules-compliant stat blocks in under 30 seconds for standard requests
- **SC-004**: Validation mode correctly identifies imbalanced enemies (95% accuracy when tested against intentionally over/under-powered stat blocks deviating by 2+ CR)
- **SC-005**: Thematic requests produce enemies where 100% of damage types, resistances, and abilities align with the requested theme
- **SC-006**: DMs can successfully use generated enemies in actual play sessions without requiring manual balance adjustments (validated through playtester feedback)
- **SC-007**: Generated enemies include at least 2-3 interesting tactical abilities appropriate for their CR that create meaningful combat decisions
- **SC-008**: Generated enemies are successfully saved to the sources subfolder with complete version history, allowing users to rollback to any previous version
