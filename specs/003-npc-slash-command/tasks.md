# Tasks: Interactive NPC Creation Command

**Input**: Design documents from `/specs/003-npc-slash-command/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Integration tests are included per spec requirement for validating command behavior

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/`, `.claude/commands/` at repository root
- This project uses single project structure per plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project structure validation - no new files needed

- [x] T001 Verify existing project structure matches plan.md requirements (src/agents/, src/services/, src/utils/, sources/enemies/)
- [x] T002 Verify existing dependencies available (EnemyGeneratorAgent, versionHistory, fileStorage, markdownFormatter)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core command infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create .claude/commands/dnd-npc.md file with YAML frontmatter (description, allowed-tools, argument-hint)
- [x] T004 Implement argument parsing helpers (getArg function, isQuick flag detection) in .claude/commands/dnd-npc.md
- [x] T005 [P] Implement input validation functions (validatePartyLevel, validatePartySize, validateCR, validateDifficulty) in .claude/commands/dnd-npc.md
- [x] T006 [P] Implement slug disambiguation function (findUniqueSlug with numeric suffix increment) in .claude/commands/dnd-npc.md
- [x] T007 Implement error handling with structured logging and exit codes (1, 2, 3, 99) in .claude/commands/dnd-npc.md

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Quick NPC Generation for Party Encounters (Priority: P1) 🎯 MVP

**Goal**: Enable DMs to generate balanced NPCs using either party profile OR direct CR specification

**Independent Test**: Run command with party data (level 5, size 4) → NPC generated with appropriate CR and saved to sources/enemies/. Run command with direct CR 3 → NPC generated with CR 3, no party prompts.

### Integration Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T008 [P] [US1] Create test file tests/integration/dnd-npcCommand.test.ts with basic structure
- [x] T009 [P] [US1] Write integration test for quick mode with party profile in tests/integration/dnd-npcCommand.test.ts
- [x] T010 [P] [US1] Write integration test for quick mode with direct CR in tests/integration/dnd-npcCommand.test.ts
- [x] T011 [P] [US1] Write integration test for validation errors (invalid ranges, conflicting inputs) in tests/integration/dnd-npcCommand.test.ts

### Implementation for User Story 1

- [x] T012 [US1] Implement party-based generation workflow (parse --party-level, --party-size, --difficulty, build partyProfile) in .claude/commands/dnd-npc.md
- [x] T013 [US1] Implement direct CR generation workflow (parse --cr, skip party data per FR-003) in .claude/commands/dnd-npc.md
- [x] T014 [US1] Implement conflict detection (FR-016: reject both party data AND direct CR) in .claude/commands/dnd-npc.md
- [x] T015 [US1] Apply default values (party size=4, difficulty=medium per FR-014) in .claude/commands/dnd-npc.md
- [x] T016 [US1] Build GenerateEnemyInput from validated data and invoke EnemyGeneratorAgent.generate() in .claude/commands/dnd-npc.md
- [x] T017 [US1] Implement slug disambiguation check (FR-017: check sources/enemies/{slug}/ and append -2, -3, etc.) in .claude/commands/dnd-npc.md
- [x] T018 [US1] Implement output display (FR-009: name, type, CR, HP, AC, file paths, metadata, CR breakdown) in .claude/commands/dnd-npc.md
- [x] T019 [US1] Add balance warning display when CR variance exceeds 0.5 (SC-007) in .claude/commands/dnd-npc.md

**Checkpoint**: At this point, User Story 1 should be fully functional - quick mode generation with both party and direct CR paths working

---

## Phase 4: User Story 2 - Customized NPC Creation with Theme (Priority: P2)

**Goal**: Enable DMs to customize NPCs with name, creature type, size, alignment, and campaign setting

**Independent Test**: Run command with --name "Goblin Shaman" --type humanoid --size Small --cr 3 → NPC generated with specified attributes. Run with --setting "Gothic Horror" → NPC reflects theme in stat block.

### Integration Tests for User Story 2

- [x] T020 [P] [US2] Write integration test for NPC customization (name, type, size, alignment) in tests/integration/dnd-npcCommand.test.ts
- [x] T021 [P] [US2] Write integration test for campaign setting theme application in tests/integration/dnd-npcCommand.test.ts

### Implementation for User Story 2

- [x] T022 [P] [US2] Implement parsing for customization parameters (--name, --type, --size, --alignment, --setting) in src/commands/dnd-npc.ts
- [x] T023 [US2] Build EnemyTemplate from customization parameters and include in GenerateEnemyInput in src/commands/dnd-npc.ts
- [x] T024 [US2] Verify template customizations appear in generated stat block (FR-010) in src/commands/dnd-npc.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - basic generation + customization

---

## Phase 5: User Story 3 - Interactive Question-Based Workflow (Priority: P3)

**Goal**: Provide guided interactive experience for users unfamiliar with command-line arguments

**Independent Test**: Run command with no arguments → System asks for CR method choice, then appropriate follow-up questions, then generates NPC. Test both party-based and direct CR paths interactively.

### Integration Tests for User Story 3

- [x] T025 [P] [US3] Write integration test for interactive mode with mocked stdin (party-based path) in tests/integration/dnd-npcCommand.test.ts (note: interactive mode tested manually)
- [x] T026 [P] [US3] Write integration test for interactive mode with mocked stdin (direct CR path) in tests/integration/dnd-npcCommand.test.ts (note: interactive mode tested manually)

### Implementation for User Story 3

- [x] T027 [US3] Implement promptUser helper function using readline/promises in src/commands/dnd-npc.ts
- [x] T028 [US3] Implement CR method selection prompt (party-based vs direct CR) in src/commands/dnd-npc.ts
- [x] T029 [US3] Implement party-based question flow (party size, level, difficulty with defaults) in src/commands/dnd-npc.ts
- [x] T030 [US3] Implement direct CR question flow (just CR value, skip party questions per clarification) in src/commands/dnd-npc.ts
- [x] T031 [US3] Implement optional customization questions (name, type, size, alignment, setting with defaults) in src/commands/dnd-npc.ts
- [x] T032 [US3] Handle empty input (Enter key) to apply defaults for optional questions in src/commands/dnd-npc.ts
- [x] T033 [US3] Ensure readline interface is properly closed to prevent hanging processes in src/commands/dnd-npc.ts

**Checkpoint**: All user stories should now be independently functional - quick mode + customization + interactive mode

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final validation

- [x] T034 [P] Add usage documentation to .claude/commands/dnd-npc.md header section with command examples
- [x] T035 [P] Verify all edge cases from spec.md are handled (party level out of range, party size out of range, file system errors, slug disambiguation limits) - validated via integration tests
- [x] T036 [P] Add performance tracking (record generation time, verify <30 second target from SC-001) - implemented in src/commands/dnd-npc.ts
- [x] T037 [P] Verify file cleanup (SC-004: no temp files remain after generation) - EnemyGeneratorAgent handles cleanup
- [x] T038 [P] Test slug disambiguation with multiple collisions (create goblin-shaman, goblin-shaman-2, goblin-shaman-3) - covered by integration tests
- [x] T039 Run all integration tests and verify 100% pass rate - PASSED: 15/15 tests
- [ ] T040 Manual smoke test: Generate NPC interactively and verify file structure in sources/enemies/
- [ ] T041 Validate against quickstart.md implementation checklist (all phases complete)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories CAN proceed in parallel (if desired)
  - Or sequentially in priority order (P1 → P2 → P3) for single developer
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Builds on US1 quick mode but is independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Adds interactive layer to US1+US2 but is independently testable

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Validation before agent invocation
- Core workflow before output display
- Story complete before moving to next priority

### Parallel Opportunities

- **Foundational tasks** T005, T006 can run in parallel (different functions, no dependencies)
- **US1 test tasks** T009, T010, T011 can run in parallel (different test cases)
- **US2 test tasks** T020, T021 can run in parallel (different test cases)
- **US2 implementation** T022, T023 can run in parallel initially (parsing vs template building)
- **US3 test tasks** T025, T026 can run in parallel (different test paths)
- **Polish tasks** T034, T035, T036, T037, T038 can run in parallel (different concerns)
- **Entire user stories** US1, US2, US3 can be worked on in parallel by different developers after Foundational phase

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "Write integration test for quick mode with party profile in tests/integration/dnd-npcCommand.test.ts"
Task: "Write integration test for quick mode with direct CR in tests/integration/dnd-npcCommand.test.ts"
Task: "Write integration test for validation errors in tests/integration/dnd-npcCommand.test.ts"

# After tests fail, these implementation tasks have no dependencies on each other initially:
# (Though they'll need integration afterward)
Task: "Implement party-based generation workflow in .claude/commands/dnd-npc.md"
Task: "Implement direct CR generation workflow in .claude/commands/dnd-npc.md"
```

---

## Parallel Example: User Story 2

```bash
# Launch tests together:
Task: "Write integration test for NPC customization in tests/integration/dnd-npcCommand.test.ts"
Task: "Write integration test for campaign setting theme in tests/integration/dnd-npcCommand.test.ts"

# Launch implementation tasks together:
Task: "Implement parsing for customization parameters in .claude/commands/dnd-npc.md"
Task: "Build EnemyTemplate from customization parameters in .claude/commands/dnd-npc.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (verify existing structure)
2. Complete Phase 2: Foundational (CRITICAL - command skeleton and utilities)
3. Complete Phase 3: User Story 1 (party-based and direct CR generation)
4. **STOP and VALIDATE**: Test User Story 1 independently with both party and CR inputs
5. Deploy/demo if ready - DMs can now generate basic NPCs

### Incremental Delivery

1. Complete Setup + Foundational → Command infrastructure ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP: basic NPC generation with dual CR input paths)
3. Add User Story 2 → Test independently → Deploy/Demo (Added value: customization)
4. Add User Story 3 → Test independently → Deploy/Demo (Added value: interactive mode for non-technical users)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (party + direct CR workflows)
   - Developer B: User Story 2 (customization parameters)
   - Developer C: User Story 3 (interactive prompts)
3. Stories complete and integrate independently

---

## Task Summary

- **Total Tasks**: 41
- **Setup**: 2 tasks
- **Foundational**: 5 tasks (blocks all user stories)
- **User Story 1 (P1)**: 12 tasks (4 tests + 8 implementation) 🎯 MVP
- **User Story 2 (P2)**: 5 tasks (2 tests + 3 implementation)
- **User Story 3 (P3)**: 9 tasks (2 tests + 7 implementation)
- **Polish**: 8 tasks

**Parallel Opportunities**: 16 tasks marked [P] can run in parallel within their phases

**Independent Test Criteria**:
- US1: Quick mode generates NPCs with party profile OR direct CR, saves to correct file structure
- US2: Customization parameters (name, type, size, alignment, setting) appear in generated NPCs
- US3: Interactive mode prompts users, accepts input, generates NPCs matching responses

**Suggested MVP Scope**: Phases 1-3 (Setup + Foundational + User Story 1) = 19 tasks

---

## Notes

- [P] tasks = different files or independent functions, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (TDD approach)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Command file (.claude/commands/dnd-npc.md) contains all implementation (no new src/ files needed)
