# Feature Specification: Enhanced NPC File Naming and CR Documentation

**Feature Branch**: `005-npc-file-improvements`
**Created**: 2025-11-20
**Status**: Draft
**Input**: User description: "Tune the npc creation pipeline to name the final file [slug]v[#] instead of just v[#] and create another document that outlines the cr and why it was assigned, as well as the reference abilities and NPC's"

## Clarifications

### Session 2025-11-20

- Q: When custom abilities are created by modifying existing spells or abilities, what level of detail should the CR documentation capture about these modifications? → A: Source ability/spell name, book reference, key modifications made, and CR impact (e.g., "Based on: Fireball (PHB p.241), Modified: damage 6d6→8d6, range 150ft→120ft, CR impact +2")
- Q: What should be the naming pattern for CR documentation files? → A: Separate file per version: "{slug}-v{number}-cr.md" (e.g., "swamp-goblin-shaman-v1-cr.md")
- Q: What structural format should CR documentation markdown files follow to ensure consistency and readability? → A: Structured sections with required headings: Summary (CR + method), Input Parameters, Reference Creatures, Ability Breakdown, with markdown formatting (lists, tables, bold/italic)
- Q: Should "latest.md" be renamed to follow the new naming pattern with the slug prefix? → A: Rename to "{slug}-latest.md" for consistency with version files
- Q: How should the system handle existing NPCs that have "latest.md" files when upgrading to the new "{slug}-latest.md" naming pattern? → A: Create "{slug}-latest.md" alongside existing "latest.md" initially, mark old file as deprecated in metadata, remove "latest.md" after migration period

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Self-Documenting Version Files (Priority: P1)

A dungeon master browses the sources/enemies directory with multiple NPC folders and sees version files. Instead of generic "v1.md", "v2.md" names that require opening the file or checking the parent folder to identify the NPC, they see descriptive filenames like "swamp-goblin-shaman-v1.md" that immediately identify what NPC each version represents.

**Why this priority**: This is the foundation for improved file discoverability. When DMs have dozens of NPCs, being able to identify files at a glance without context-switching dramatically improves their workflow. This directly impacts every NPC generation and retrieval operation.

**Independent Test**: Can be fully tested by generating a new NPC and verifying the version file is named "{slug}-v{number}.md" (e.g., "goblin-shaman-v1.md") instead of just "v1.md", then confirming file readability and usability.

**Acceptance Scenarios**:

1. **Given** a DM generates a new NPC named "Swamp Goblin Shaman", **When** the files are created, **Then** the version file is named "swamp-goblin-shaman-v1.md" instead of "v1.md"
2. **Given** an existing NPC is regenerated creating version 2, **When** the new version is created, **Then** the file is named "{slug}-v2.md" (e.g., "swamp-goblin-shaman-v2.md")
3. **Given** a new NPC is generated, **When** the files are created, **Then** a "{slug}-latest.md" file (e.g., "swamp-goblin-shaman-latest.md") is created pointing to the current version
4. **Given** an existing NPC folder contains an old "latest.md" file, **When** the NPC is regenerated, **Then** both "latest.md" and "{slug}-latest.md" exist temporarily, with "latest.md" marked as deprecated in metadata until removed after migration
5. **Given** a DM browses the NPC folder in a file explorer, **When** viewing files without opening them, **Then** the filename alone identifies which NPC the version belongs to
6. **Given** multiple NPC folders in the enemies directory, **When** searching for files by name pattern, **Then** the slug prefix enables finding all versions of a specific NPC across the filesystem

---

### User Story 2 - CR Assignment Transparency (Priority: P1)

A dungeon master generates an NPC and wants to understand why the system assigned a specific challenge rating. They need to see the logic behind the CR calculation, including party parameters (if used), reference creatures that informed the decision, and which abilities contributed to the CR determination.

**Why this priority**: CR calculation is a black box without this documentation. DMs need to trust the system's balance decisions and make informed adjustments. This is critical for learning how the system works and validating that generated NPCs are appropriate for their encounters.

**Independent Test**: Can be fully tested by generating an NPC and verifying a CR explanation document is created, containing the assigned CR, calculation method (party-based or direct), reference creatures used, and ability contributions to CR.

**Acceptance Scenarios**:

1. **Given** a DM generates an NPC named "Swamp Goblin Shaman" for a level 5 party of 4 players with medium difficulty, **When** generation completes, **Then** a CR documentation file named "swamp-goblin-shaman-v1-cr.md" is created that explains the calculated CR (approximately 5), the party parameters used, and the encounter difficulty multiplier applied
2. **Given** a DM generates an NPC with direct CR specification (e.g., CR 8), **When** generation completes, **Then** the CR documentation shows CR was directly specified by the user and lists reference creatures at that CR level
3. **Given** an NPC with multiple special abilities, **When** the CR documentation is viewed, **Then** it lists each significant ability and how it influenced the final CR (e.g., "Spellcasting +1 CR", "Multiattack +2 CR")
4. **Given** an NPC with a custom ability derived from an existing spell, **When** the CR documentation is viewed, **Then** it shows the source spell name, book reference, specific modifications made, and CR impact (e.g., "Based on: Fireball (PHB p.241), Modified: damage 6d6→8d6, range 150ft→120ft, CR impact +2")
5. **Given** reference creatures were used during generation, **When** the CR documentation is viewed, **Then** it lists at least 2-3 example creatures at the same CR with their names and sources

---

### User Story 3 - CR Documentation Persistence and Versioning (Priority: P2)

A dungeon master regenerates an NPC to try different variations (adjusting abilities, CR, or theme). Each version has its own CR documentation so they can compare why different versions received different challenge ratings and understand how changes affected balance.

**Why this priority**: After basic CR documentation works (P1), DMs need to compare versions to understand the impact of changes. This supports iterative refinement and learning.

**Independent Test**: Can be tested by generating an NPC, then regenerating it with different parameters, and verifying each version has its own separate CR documentation file showing different calculations.

**Acceptance Scenarios**:

1. **Given** an NPC named "Swamp Goblin Shaman" exists with version 1 and CR documentation, **When** the DM regenerates it as version 2 with a higher CR, **Then** two separate CR documentation files exist ("swamp-goblin-shaman-v1-cr.md" and "swamp-goblin-shaman-v2-cr.md") showing the different CR calculations
2. **Given** multiple versions of an NPC with different CR values, **When** the DM reviews CR documentation files, **Then** they can compare the reasoning and reference creatures across versions
3. **Given** an NPC version is deleted, **When** the associated CR documentation is checked, **Then** it remains accessible independently (if stored per-version) or clearly indicates which version it describes

---

### Edge Cases

- What happens when a slug is extremely long (40+ characters)? Does the combined filename "{slug}-v{number}.md" exceed filesystem limits?
- What happens when reference creatures or abilities cannot be found to explain CR assignment?
- What happens when CR is assigned through custom/manual adjustment? How is that documented?
- What happens if CR documentation file creation fails but NPC generation succeeds? Is the NPC still usable?
- What happens when regenerating an NPC with a different CR calculation method (switching from party-based to direct CR)? How is the difference documented?
- What happens when the system uses multiple reference sources (different monsters, NPCs from different books)? How are sources cited?
- What happens if the old "latest.md" file is read-only or cannot be marked as deprecated during migration?
- What happens if both "latest.md" and "{slug}-latest.md" exist but point to different versions during migration?
- What determines when the migration period ends and "latest.md" files are removed?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST name version files using pattern "{slug}-v{version-number}.md" where slug is the NPC's URL-safe identifier (e.g., "swamp-goblin-shaman-v1.md")
- **FR-002**: System MUST create or update a "{slug}-latest.md" file (symlink or copy) pointing to the newest version file (e.g., "swamp-goblin-shaman-latest.md" points to "swamp-goblin-shaman-v2.md")
- **FR-003**: System MUST generate a CR documentation file for each NPC version using naming pattern "{slug}-v{version-number}-cr.md" (e.g., "swamp-goblin-shaman-v1-cr.md") explaining the challenge rating assignment
- **FR-004**: System MUST include in CR documentation the final assigned CR value and the calculation method used (party-based or direct specification)
- **FR-005**: System MUST include in CR documentation the input parameters that determined CR (party size, party level, difficulty when using party-based calculation; or direct CR value when specified)
- **FR-006**: System MUST include in CR documentation at least 2-3 reference creatures at the same CR level with their names and source books
- **FR-007**: System MUST include in CR documentation a breakdown of abilities that influenced CR calculation, showing how each significant ability adjusted the base CR; for custom abilities derived from existing spells or abilities, documentation MUST include the source ability name, source book reference (e.g., "PHB p.241"), key modifications made (damage changes, range adjustments, etc.), and the resulting CR impact
- **FR-008**: System MUST structure CR documentation with required markdown sections: Summary (containing CR value and calculation method), Input Parameters (party or direct CR details), Reference Creatures (2-3 examples with sources), and Ability Breakdown (each ability's CR contribution with custom ability source details)
- **FR-009**: System MUST generate unique CR documentation for each version when an NPC is regenerated
- **FR-010**: System MUST preserve existing version files and their CR documentation when new versions are created
- **FR-011**: System MUST handle cases where reference creatures cannot be found by documenting the CR assignment method used instead
- **FR-012**: System MUST ensure CR documentation file creation does not block NPC generation (generation succeeds even if CR doc creation fails)
- **FR-013**: System MUST update metadata.json to reference the new filename pattern for version tracking
- **FR-014**: System MUST handle migration from old "latest.md" files by creating "{slug}-latest.md" alongside the existing file, marking "latest.md" as deprecated in metadata, and removing the old file after a migration period to ensure smooth transition without breaking existing references

### Key Entities

- **Version File**: The markdown file containing the complete NPC stat block, now named "{slug}-v{number}.md" for better identification
- **Latest File**: A file named "{slug}-latest.md" (symlink or copy) that always points to the most recent version of the NPC for convenient access
- **CR Documentation**: A structured markdown file named "{slug}-v{number}-cr.md" with required sections (Summary, Input Parameters, Reference Creatures, Ability Breakdown) explaining CR assignment with consistent formatting using lists, tables, and emphasis
- **Reference Creature**: Example monsters or NPCs at the same CR level used as balance benchmarks during generation
- **Ability Contribution**: Documentation of how specific abilities (spellcasting, multiattack, resistances) influenced the final CR calculation; for custom abilities, includes source ability/spell name, book reference, specific modifications (damage, range, duration, etc.), and CR impact
- **Metadata Tracking**: Updated metadata.json file that tracks version filenames and associates each version with its CR documentation

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of newly generated NPC version files follow the "{slug}-v{number}.md" naming pattern
- **SC-002**: Every generated NPC has an accompanying CR documentation file created within 5 seconds of NPC generation completion
- **SC-003**: CR documentation includes all required information (assigned CR, calculation method, input parameters, reference creatures, ability breakdown) for 100% of generations
- **SC-004**: Users can identify which NPC a version file represents by filename alone without opening the file or checking the parent directory
- **SC-005**: CR documentation's structured format (Summary, Input Parameters, Reference Creatures, Ability Breakdown sections) enables users to understand CR assignment reasoning within 30 seconds of reading
- **SC-006**: When comparing versions of the same NPC, users can identify CR calculation differences through CR documentation within 1 minute
- **SC-007**: Reference creature information includes at least 2 examples for 90% of generations (may be fewer for very high or very low CR ranges)
- **SC-008**: Ability breakdown accounts for all major combat-affecting abilities (offensive, defensive, utility) that influenced CR

## Assumptions

- The existing NPC generation system already has access to reference creature databases or can query them during generation
- The system already calculates ability contributions to CR internally and can expose this information for documentation
- The slug generation logic remains unchanged and produces URL-safe identifiers suitable for filenames
- The filesystem supports filenames up to at least 100 characters to accommodate "{slug}-v{number}.md" pattern
- CR documentation will be stored as separate markdown files using pattern "{slug}-v{number}-cr.md" (e.g., "swamp-goblin-shaman-v1-cr.md")
- The "{slug}-latest.md" file will be implemented as either a symlink (on systems supporting it) or a copy of the most recent version
- Existing version files (v1.md, v2.md, etc.) from older NPC generations will not be retroactively renamed
- Migration from "latest.md" to "{slug}-latest.md" will occur gradually as NPCs are regenerated, with both files coexisting temporarily to prevent breaking changes
- The migration period duration will be determined during implementation planning based on user adoption patterns
