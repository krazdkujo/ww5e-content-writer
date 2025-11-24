# Tasks: NPC Flavor Integration

**Input**: Design documents from `/specs/006-npc-flavor-integration/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests already exist in the codebase (Vitest). New tests will be added for flavor integration features.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- TypeScript with Node.js 18+ (ES modules)
- Existing structure: `src/models/`, `src/services/`, `src/flavor/`, `src/commands/`, `src/utils/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create new model files and update existing files to support flavor integration

- [X] T001 [P] Create CustomAbility model in src/models/CustomAbility.ts
- [X] T002 [P] Create FlavorElements model in src/models/FlavorElements.ts
- [X] T003 [P] Create CustomFlavorInput model in src/models/CustomFlavorInput.ts
- [X] T004 [P] Create FlavorGenerationContext model in src/models/FlavorGenerationContext.ts
- [X] T005 Update EnemyStatBlock model to include flavor and customAbilities fields in src/models/EnemyStatBlock.ts
- [X] T006 Update EnemyMetadata model to track flavor parameters in src/models/EnemyMetadata.ts
- [X] T007 Extend BalanceWarning model to include flavor validation categories in src/models/BalanceWarning.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core services and utilities that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T008 Create CustomAbilityIntegrator service in src/services/customAbilityIntegrator.ts with parseCustomAbilities() function
- [X] T009 Implement natural language parsing patterns (range, DC, damage, attack bonus) in customAbilityIntegrator
- [X] T010 Implement Zod validation for parsed abilities in customAbilityIntegrator
- [X] T011 Implement applyToStatBlock() function in customAbilityIntegrator to merge abilities into stat blocks
- [X] T012 Implement D&D 5E description generation for custom abilities in customAbilityIntegrator
- [X] T013 Create FlavorValidator service in src/flavor/flavor-validator.ts
- [X] T014 Implement validateFlavorMechanicsConsistency() function in FlavorValidator
- [X] T015 Update markdownFormatter in src/utils/markdownFormatter.ts to support flavor sections

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Automatic Flavor Generation (Priority: P1) 🎯 MVP

**Goal**: Every NPC generated via /dnd-npc automatically includes appearance, behavior, and personality sections without requiring additional commands

**Independent Test**: Run `/dnd-npc --quick --cr 5 --name "Test NPC"` and verify the output markdown file includes both mechanical stat block AND flavor sections (appearance, behavior, personality) with auto-generated content

### Implementation for User Story 1

- [X] T016 [P] [US1] Create FlavorGenerator service in src/services/flavorGenerator.ts with generate() method signature
- [X] T017 [P] [US1] Implement analyzeAbilityForFlavor() helper in FlavorGenerator to extract flavor hints from abilities
- [X] T018 [US1] Implement generateFlavorElements() main function in FlavorGenerator
- [X] T019 [US1] Integrate FlavorGenerator with custom flavor precedence logic (user-provided vs auto-generated)
- [X] T020 [US1] Update tone-applicator in src/flavor/tone-applicator.ts to accept ability hints and weave into text
- [X] T021 [US1] Extend EnemyGeneratorAgent in src/agents/enemyGenerator.ts to invoke FlavorGenerator after stat block generation
- [X] T022 [US1] Update markdown formatter to output flavor sections above stat block separator line
- [X] T023 [US1] Update versionHistory service in src/services/versionHistory.ts to save flavor metadata
- [X] T024 [US1] Add flavor generation timing metrics to metadata output

### Tests for User Story 1

- [ ] T025 [P] [US1] Unit test for FlavorGenerator.generate() with auto-generation in tests/unit/flavorGenerator.test.ts
- [ ] T026 [P] [US1] Unit test for ability hint analysis in tests/unit/flavorGenerator.test.ts
- [ ] T027 [P] [US1] Integration test for full NPC generation with auto-flavor in tests/integration/npcFlavorIntegration.test.ts
- [ ] T028 [P] [US1] Snapshot test for markdown output format with flavor sections in tests/integration/npcFlavorIntegration.test.ts

**Checkpoint**: At this point, `/dnd-npc` commands produce complete NPCs with both mechanics and auto-generated flavor

---

## Phase 4: User Story 2 - Custom Abilities and Flavor Integration (Priority: P1)

**Goal**: Users can specify custom abilities and flavor via command-line parameters, and the system integrates them into both stat block mechanics and narrative flavor

**Independent Test**: Run `/dnd-npc --quick --cr 5 --name "Fire Drake" --abilities "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage" --appearance "A red-scaled dragon"` and verify: (1) stat block includes Fire Breath action, (2) appearance uses custom text, (3) behavior mentions fire/flame

### Implementation for User Story 2

- [X] T029 [US2] Update npc command in src/commands/npc.ts to add --abilities parameter
- [X] T030 [US2] Update npc command to add --appearance parameter
- [X] T031 [US2] Update npc command to add --flavor parameter
- [X] T032 [US2] Update npc command to add --setting parameter
- [X] T033 [US2] Implement command-line argument parsing for new parameters in npc command
- [X] T034 [US2] Integrate CustomAbilityIntegrator.parseCustomAbilities() in npc command workflow
- [X] T035 [US2] Pass custom abilities to FlavorGenerator as context
- [X] T036 [US2] Pass custom flavor input to FlavorGenerator
- [X] T037 [US2] Implement setting document loading in npc command
- [X] T038 [US2] Update FlavorGenerator to handle custom appearance/behavior/personality override
- [X] T039 [US2] Ensure setting tone applies only to auto-generated sections (never to user-provided text)
- [X] T040 [US2] Update EnemyGeneratorAgent to pass custom abilities to stat block generator
- [X] T041 [US2] Implement CR recalculation for custom abilities in crCalculator service

### Tests for User Story 2

- [ ] T042 [P] [US2] Unit test for parseCustomAbilities() with various input formats in tests/unit/customAbilityIntegrator.test.ts
- [ ] T043 [P] [US2] Unit test for custom ability parsing error handling in tests/unit/customAbilityIntegrator.test.ts
- [ ] T044 [P] [US2] Unit test for applyToStatBlock() in tests/unit/customAbilityIntegrator.test.ts
- [ ] T045 [P] [US2] Unit test for custom flavor precedence in FlavorGenerator in tests/unit/flavorGenerator.test.ts
- [ ] T046 [P] [US2] Unit test for setting tone application (only to auto-generated) in tests/unit/flavorGenerator.test.ts
- [ ] T047 [P] [US2] Integration test for NPC with custom abilities in tests/integration/npcFlavorIntegration.test.ts
- [ ] T048 [P] [US2] Integration test for NPC with custom appearance and auto-behavior in tests/integration/npcFlavorIntegration.test.ts
- [ ] T049 [P] [US2] Integration test for NPC with setting tone application in tests/integration/npcFlavorIntegration.test.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - NPCs can be generated with auto-flavor OR custom abilities/flavor

---

## Phase 5: User Story 3 - Flavor Override and Regeneration (Priority: P2)

**Goal**: Users can regenerate existing NPCs with modified flavor while preserving mechanical stats, and can specify partial customization

**Independent Test**: Generate NPC with `/dnd-npc --quick --cr 5 --name "Test Dragon"`, then run `/dnd-npc --regenerate test-dragon --flavor "cunning pack hunter"` and verify: (1) CR, HP, AC remain identical, (2) behavior/personality updated with new flavor, (3) new version file created (v2.md)

### Implementation for User Story 3

- [ ] T050 [US3] Update npc command to add --regenerate parameter in src/commands/npc.ts
- [ ] T051 [US3] Update npc command to add --keep-mechanics flag in src/commands/npc.ts
- [ ] T052 [US3] Implement slug validation for regeneration (check if NPC exists)
- [ ] T053 [US3] Implement metadata loading for existing NPC in regeneration workflow
- [ ] T054 [US3] Extract original generation parameters from metadata (partySize, partyLevel, CR, template)
- [ ] T055 [US3] Implement deterministic stat block regeneration with same parameters
- [ ] T056 [US3] Apply new flavor parameters to regenerated stat block
- [ ] T057 [US3] Implement version increment logic (v1 → v2 → v3...)
- [ ] T058 [US3] Update metadata to track flavor regeneration parameters
- [ ] T059 [US3] Implement partial customization (user provides appearance only, system generates rest)
- [ ] T060 [US3] Add validation warnings for flavor-mechanics conflicts (e.g., "towering giant" for Small creature)

### Tests for User Story 3

- [ ] T061 [P] [US3] Unit test for metadata parameter extraction in tests/unit/versionHistory.test.ts
- [ ] T062 [P] [US3] Unit test for deterministic regeneration (same inputs → same mechanics) in tests/unit/enemyGenerator.test.ts
- [ ] T063 [P] [US3] Integration test for full regeneration workflow in tests/integration/npcFlavorIntegration.test.ts
- [ ] T064 [P] [US3] Integration test for partial customization (custom appearance + auto behavior) in tests/integration/npcFlavorIntegration.test.ts
- [ ] T065 [P] [US3] Integration test for flavor-mechanics consistency validation warnings in tests/integration/npcFlavorIntegration.test.ts

**Checkpoint**: All user stories should now be independently functional - NPCs can be generated, customized, and regenerated

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories, documentation, and validation

- [ ] T066 [P] Update /dnd-npc command documentation in .claude/commands/dnd-npc.md with new parameters
- [ ] T067 [P] Add error handling for custom ability parsing failures with helpful messages
- [ ] T068 [P] Add error handling for invalid regeneration targets (NPC not found)
- [ ] T069 [P] Implement performance optimization for flavor generation (ensure < 5 second target)
- [ ] T070 [P] Add console logging for flavor generation progress and timing
- [ ] T071 Update README or project documentation with flavor integration examples
- [ ] T072 Run quickstart.md validation - verify all examples work
- [ ] T073 [P] Code cleanup: Remove any debug logging, ensure consistent error messages
- [ ] T074 [P] Validate all Zod schemas are properly exported and typed
- [ ] T075 Run full test suite and fix any failing tests from existing functionality
- [ ] T076 Performance benchmark: Measure end-to-end NPC generation time with flavor

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User Story 1 (Auto flavor): Independent, can start after Phase 2
  - User Story 2 (Custom abilities/flavor): Extends User Story 1, adds parameters
  - User Story 3 (Regeneration): Depends on User Story 1 core functionality
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1) - Auto Flavor**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1) - Custom Abilities**: Builds on User Story 1 but is independently testable - both are P1 priority so should be developed together
- **User Story 3 (P2) - Regeneration**: Depends on User Story 1 core functionality (needs existing NPCs to regenerate)

### Within Each User Story

- Models before services (T001-T007 before T008-T015)
- Core services before feature services (CustomAbilityIntegrator before FlavorGenerator)
- FlavorGenerator before EnemyGeneratorAgent integration
- Implementation before tests (but tests should be written first and fail)
- Story complete before moving to next priority

### Parallel Opportunities

- **Phase 1**: All model creation tasks (T001-T007) can run in parallel
- **Phase 2**: Most foundational tasks can run in parallel, except T008-T012 are sequential (CustomAbilityIntegrator internal tasks)
- **User Story 1**: T016-T017 can run in parallel, then T018-T020 sequential, then T021-T024 sequential
- **User Story 2**: T029-T033 (parameter additions) can run in parallel, T034-T041 sequential
- **User Story 3**: T050-T052 can run in parallel, rest sequential
- **Tests**: All test tasks marked [P] can run in parallel within their story
- **Polish**: Most tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch model creation tasks together:
Task: "Create CustomAbility model in src/models/CustomAbility.ts"
Task: "Create FlavorElements model in src/models/FlavorElements.ts"
Task: "Create CustomFlavorInput model in src/models/CustomFlavorInput.ts"

# Launch test tasks together (after implementation):
Task: "Unit test for FlavorGenerator.generate() in tests/unit/flavorGenerator.test.ts"
Task: "Unit test for ability hint analysis in tests/unit/flavorGenerator.test.ts"
Task: "Integration test for full NPC generation in tests/integration/npcFlavorIntegration.test.ts"
```

---

## Parallel Example: User Story 2

```bash
# Launch parameter addition tasks together:
Task: "Update npc command to add --abilities parameter"
Task: "Update npc command to add --appearance parameter"
Task: "Update npc command to add --flavor parameter"
Task: "Update npc command to add --setting parameter"

# Launch test tasks together (after implementation):
Task: "Unit test for parseCustomAbilities() in tests/unit/customAbilityIntegrator.test.ts"
Task: "Unit test for custom ability parsing errors in tests/unit/customAbilityIntegrator.test.ts"
Task: "Unit test for applyToStatBlock() in tests/unit/customAbilityIntegrator.test.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

Since both User Story 1 and User Story 2 are marked P1 priority, they should be implemented together as the MVP:

1. Complete Phase 1: Setup (T001-T007)
2. Complete Phase 2: Foundational (T008-T015) - CRITICAL
3. Complete Phase 3: User Story 1 (T016-T028) - Auto flavor
4. Complete Phase 4: User Story 2 (T029-T049) - Custom abilities/flavor
5. **STOP and VALIDATE**: Test both stories independently
6. Deploy/demo if ready

### Incremental Delivery

1. **Foundation**: Complete Setup + Foundational (T001-T015)
2. **MVP Release**: Add User Stories 1 + 2 (T016-T049) → Test independently → Deploy/Demo
   - NPCs now have auto-flavor AND support custom abilities/flavor
3. **Enhancement Release**: Add User Story 3 (T050-T065) → Test independently → Deploy/Demo
   - NPCs can now be regenerated with modified flavor
4. **Polish Release**: Complete Phase 6 (T066-T076) → Final validation → Deploy

### Parallel Team Strategy

With multiple developers:

1. **Team completes Setup + Foundational together** (T001-T015)
2. Once Foundational is done:
   - **Developer A**: User Story 1 implementation (T016-T024)
   - **Developer B**: User Story 2 parameter additions (T029-T033)
   - **Developer C**: Tests for User Story 1 (T025-T028)
3. **Developer A + B**: Integrate User Stories 1 + 2 (T034-T041)
4. **Developer C**: Tests for User Story 2 (T042-T049)
5. **Developer D** (if available): User Story 3 (T050-T060)

---

## Task Counts

- **Phase 1 (Setup)**: 7 tasks (all parallelizable)
- **Phase 2 (Foundational)**: 8 tasks (blocks all stories)
- **Phase 3 (User Story 1)**: 13 tasks (9 implementation + 4 tests)
- **Phase 4 (User Story 2)**: 21 tasks (13 implementation + 8 tests)
- **Phase 5 (User Story 3)**: 16 tasks (11 implementation + 5 tests)
- **Phase 6 (Polish)**: 11 tasks
- **Total**: 76 tasks

### MVP Scope (User Stories 1 + 2)
- **Tasks**: T001-T049 (49 tasks)
- **Est. Time**: ~3-4 days for single developer
- **Value**: Complete flavor integration with auto-generation and custom abilities

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (write tests first)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Performance target: Flavor generation adds < 5 seconds to NPC generation
- All custom text takes precedence over auto-generated (never modify user input)
- Setting tone applies ONLY to auto-generated sections
