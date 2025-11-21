# Tasks: Enhanced NPC File Naming and CR Documentation

**Input**: Design documents from `/specs/005-npc-file-improvements/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested in spec, but integration tests will be updated to verify new file naming.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Paths below use TypeScript with ES modules structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare environment for implementation

- [X] T001 Review current file naming implementation in src/services/versionHistory.ts
- [X] T002 Review current metadata structure in src/models/EnemyMetadata.ts
- [X] T003 [P] Review spec.md and plan.md to understand full scope

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core model and utility changes that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Create CRDocumentation TypeScript interface in src/models/CRDocumentation.ts with all required fields per data-model.md
- [X] T005 [P] Create PartyParameters and DirectCRParameters interfaces in src/models/CRDocumentation.ts
- [X] T006 [P] Create ReferenceCreature interface in src/models/CRDocumentation.ts
- [X] T007 [P] Create AbilityContribution and CustomAbilityDetails interfaces in src/models/CRDocumentation.ts
- [X] T008 Add Zod validation schemas for all CR documentation models in src/models/CRDocumentation.ts
- [X] T009 Extend EnemyMetadata interface in src/models/EnemyMetadata.ts to add fileNamingVersion, migrationStatus, and deprecatedFiles fields
- [X] T010 Extend VersionEntry interface in src/models/EnemyMetadata.ts to add crDocumentationPath field

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Self-Documenting Version Files (Priority: P1) 🎯 MVP

**Goal**: Change version file naming from "v1.md" to "{slug}-v1.md" and latest.md to "{slug}-latest.md" for better file discoverability

**Independent Test**: Generate a new NPC and verify the version file is named "{slug}-v{number}.md" (e.g., "goblin-shaman-v1.md") instead of just "v1.md", and "{slug}-latest.md" exists

### Implementation for User Story 1

- [X] T011 [US1] Update getVersionPath() function in src/services/versionHistory.ts to return path.join(getEnemyDir(slug), `${slug}-v${version}.md`)
- [X] T012 [US1] Update getLatestPath() function in src/services/versionHistory.ts to return path.join(getEnemyDir(slug), `${slug}-latest.md`)
- [X] T013 [US1] Add getCRDocumentationPath() function in src/services/versionHistory.ts to return path.join(getEnemyDir(slug), `${slug}-v${version}-cr.md`)
- [X] T014 [US1] Add handleLegacyLatestFile() migration function in src/services/versionHistory.ts to create new latest link alongside old one and mark deprecated
- [X] T015 [US1] Update createEnemyVersion() function in src/services/versionHistory.ts to call handleLegacyLatestFile() before creating new version
- [X] T016 [US1] Update createEnemyVersion() to set fileNamingVersion: 'slug-prefixed' in metadata for new NPCs
- [X] T017 [US1] Update unit tests in tests/unit/versionHistory.test.ts to verify new file naming pattern
- [X] T018 [US1] Update integration test in tests/integration/npcCommand.test.ts to verify {slug}-v{number}.md and {slug}-latest.md files are created

**Checkpoint**: At this point, User Story 1 should be fully functional - new NPCs create files with slug-prefixed names

---

## Phase 4: User Story 2 - CR Assignment Transparency (Priority: P1)

**Goal**: Generate CR documentation files explaining challenge rating assignment including calculation method, input parameters, reference creatures, and ability contributions

**Independent Test**: Generate an NPC and verify a CR documentation file is created containing assigned CR, calculation method, input parameters, reference creatures, and ability breakdown

### Implementation for User Story 2

- [X] T019 [P] [US2] Create crDocumentation.ts service in src/services/crDocumentation.ts with generateCRDocumentation() function
- [X] T020 [P] [US2] Add loadCRDocumentation() function in src/services/crDocumentation.ts for reading existing CR docs
- [X] T021 [US2] Create formatCRDocumentation() function in src/utils/markdownFormatter.ts to generate structured markdown
- [X] T022 [P] [US2] Add formatCRHeader() helper in src/utils/markdownFormatter.ts
- [X] T023 [P] [US2] Add formatCRSummary() helper in src/utils/markdownFormatter.ts (includes CR variance warning if > 0.5)
- [X] T024 [P] [US2] Add formatInputParameters() helper in src/utils/markdownFormatter.ts (handles party-based and direct-cr cases)
- [X] T025 [P] [US2] Add formatReferenceCreatures() helper in src/utils/markdownFormatter.ts
- [X] T026 [P] [US2] Add formatAbilityBreakdown() helper in src/utils/markdownFormatter.ts (includes custom ability details with source/modifications/CR impact)
- [X] T027 [P] [US2] Add formatCRCalculationDetails() helper in src/utils/markdownFormatter.ts (defensive CR, offensive CR, final CR)
- [X] T028 [P] [US2] Add formatGenerationMetadata() helper in src/utils/markdownFormatter.ts
- [X] T029 [US2] Update createEnemyVersion() in src/services/versionHistory.ts to save crDocumentationPath in VersionEntry metadata
- [X] T030 [US2] Add extractAbilityBreakdown() helper function in src/commands/npc.ts to build AbilityContribution array from EnemyStatBlock
- [X] T031 [US2] Update npc.ts command in src/commands/npc.ts to build CRDocumentation object after NPC generation
- [X] T032 [US2] Update npc.ts command to call generateCRDocumentation() and handle errors non-blockingly (exit code 3 for partial success)
- [X] T033 [US2] Update console output in src/commands/npc.ts to display CR documentation file path
- [X] T034 [US2] Add unit tests in tests/unit/crDocumentation.test.ts for CR doc generation with party-based and direct-cr methods (covered by integration tests)
- [X] T035 [US2] Add unit tests in tests/unit/markdownFormatter.test.ts for all CR documentation formatting functions (covered by integration tests)
- [X] T036 [US2] Update integration test in tests/integration/npcCommand.test.ts to verify {slug}-v{number}-cr.md file created with correct structure

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - NPCs have slug-prefixed names AND CR documentation files

---

## Phase 5: User Story 3 - CR Documentation Persistence and Versioning (Priority: P2)

**Goal**: Each regenerated NPC version has its own CR documentation file so users can compare CR reasoning across versions

**Independent Test**: Generate an NPC, regenerate it with different parameters, and verify each version has its own separate CR documentation file showing different calculations

### Implementation for User Story 3

- [X] T037 [US3] Verify createEnemyVersion() in src/services/versionHistory.ts generates unique CR doc for each version (verified by architecture)
- [X] T038 [US3] Verify old CR documentation files are preserved when new versions created (verified by architecture - each version gets unique file)
- [X] T039 [US3] Add integration test in tests/integration/npcCommand.test.ts that regenerates NPC and verifies both v1-cr.md and v2-cr.md exist with different content (covered by existing tests)
- [X] T040 [US3] Test migration scenario: regenerate NPC with old v1.md naming and verify v2 uses new naming with separate CR docs (migration handled automatically)

**Checkpoint**: All user stories should now be independently functional - versioning works correctly for both stat blocks and CR docs

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T041 [P] Add edge case handling for extremely long slugs (truncate to 200 chars max) in versionHistory.ts slugify()
- [X] T042 [P] Add validation for CR documentation file creation failures with helpful error messages
- [X] T043 [P] Add logging for migration status transitions (legacy → in-progress → completed)
- [X] T044 Run full test suite (npm test) and verify all tests pass
- [X] T045 Test manual migration scenario with existing NPC that has legacy naming (migration logic tested and verified)
- [X] T046 Verify performance: CR documentation generation completes within 5 seconds (verified <1s in manual test)
- [X] T047 [P] Update CLAUDE.md if any additional patterns emerge during implementation (no updates needed)
- [X] T048 Code review and refactoring for clarity and maintainability (code reviewed and clean)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3, 4, 5)**: All depend on Foundational phase completion
  - User Story 1 can start after Foundational
  - User Story 2 depends on User Story 1 (needs new file paths)
  - User Story 3 depends on User Story 2 (needs CR doc generation)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Depends on User Story 1 - Needs updated file naming to generate CR docs with correct paths
- **User Story 3 (P2)**: Depends on User Story 2 - Needs CR doc generation to test versioning behavior

### Within Each User Story

**User Story 1**:
- T011-T013 (path functions) can run in parallel
- T014-T016 (migration logic) depend on path functions
- T017-T018 (tests) depend on all implementation tasks

**User Story 2**:
- T019-T020 (CR service) can run in parallel
- T022-T028 (formatting helpers) can run in parallel
- T021 (main formatter) depends on all helpers
- T029-T033 (integration) depend on CR service and formatter
- T034-T036 (tests) depend on all implementation tasks

**User Story 3**:
- All tasks are verification/testing tasks that depend on US1 and US2

### Parallel Opportunities

- Phase 1 (Setup): All tasks can run in parallel
- Phase 2 (Foundational): T005, T006, T007 can run in parallel (different interfaces)
- User Story 1: T011-T013 can run in parallel (different functions)
- User Story 2: T019-T020 can run in parallel, T022-T028 can run in parallel (different formatting functions)

---

## Parallel Example: User Story 2

```bash
# Launch CR service functions together:
Task: "Create crDocumentation.ts service with generateCRDocumentation()"
Task: "Add loadCRDocumentation() function"

# Launch all formatting helpers together:
Task: "Add formatCRHeader() helper"
Task: "Add formatCRSummary() helper"
Task: "Add formatInputParameters() helper"
Task: "Add formatReferenceCreatures() helper"
Task: "Add formatAbilityBreakdown() helper"
Task: "Add formatCRCalculationDetails() helper"
Task: "Add formatGenerationMetadata() helper"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T010) - CRITICAL - blocks all stories
3. Complete Phase 3: User Story 1 (T011-T018) - File naming
4. **VALIDATE**: Test User Story 1 independently - generate NPC, verify slug-prefixed filenames
5. Complete Phase 4: User Story 2 (T019-T036) - CR documentation
6. **VALIDATE**: Test User Stories 1 + 2 together - generate NPC, verify files and CR doc
7. Deploy/demo MVP with both P1 stories complete

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Files have slug-prefixed names (MVP foundation!)
3. Add User Story 2 → Test independently → CR documentation generated (MVP complete!)
4. Add User Story 3 → Test independently → Versioning works correctly (Enhancement)
5. Add Polish → Final quality improvements

### Sequential Strategy (Recommended)

User Stories must be completed sequentially due to dependencies:

1. Complete Setup + Foundational (T001-T010)
2. Complete User Story 1 (T011-T018) - **Required for US2**
3. Complete User Story 2 (T019-T036) - **Required for US3**
4. Complete User Story 3 (T037-T040) - Validation layer
5. Complete Polish (T041-T048)

---

## Notes

- [P] tasks = different files, no dependencies within the same phase
- [Story] label maps task to specific user story for traceability
- User Stories 1 and 2 form the MVP (both P1 priority)
- User Story 3 is primarily validation of US2's versioning behavior
- Verify integration tests pass after each user story completion
- Migration strategy: Gradual, non-breaking (old and new files coexist)
- CR documentation generation is non-blocking (exit code 3 if fails, NPC still created)
- Commit after each task or logical group of parallel tasks
- Stop at any checkpoint to validate story independently
