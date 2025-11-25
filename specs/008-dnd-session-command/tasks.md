# Tasks: D&D Session Command

**Input**: Design documents from `/specs/008-dnd-session-command/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Manual testing via slash command invocation (no automated tests requested)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, at repository root
- Slash commands in `.claude/commands/`
- Session output in `sessions/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and shared models

- [x] T001 Create sessions/ directory for generated session output
- [x] T002 [P] Create EncounterType type definition in src/models/Encounter.ts
- [x] T003 [P] Create Encounter interface in src/models/Encounter.ts
- [x] T004 [P] Create IntensityCurve interface in src/models/SessionOutline.ts
- [x] T005 [P] Create ResourceManagement interface in src/models/SessionOutline.ts
- [x] T006 [P] Create SessionOutline interface in src/models/SessionOutline.ts
- [x] T007 [P] Create SessionParameters interface in src/models/SessionParameters.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core services that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create TIMING_TABLE lookup constant in src/services/guideParser.ts
- [x] T009 [P] Create DC_TABLE lookup constant in src/services/guideParser.ts
- [x] T010 [P] Create CR_TABLE lookup constant in src/services/guideParser.ts
- [x] T011 [P] Create TRAP_DAMAGE_TABLE lookup constant in src/services/guideParser.ts
- [x] T012 [P] Create PACING_TABLE lookup constant in src/services/guideParser.ts
- [x] T013 Implement getLevelRange() helper function in src/services/guideParser.ts
- [x] T014 Implement getDCForLevel() function in src/services/guideParser.ts
- [x] T015 [P] Implement getCRForLevel() function in src/services/guideParser.ts
- [x] T016 [P] Implement getTrapDamageForLevel() function in src/services/guideParser.ts
- [x] T017 [P] Implement getTimingForEncounter() function in src/services/guideParser.ts
- [x] T018 [P] Implement getPacingForDuration() function in src/services/guideParser.ts
- [x] T019 Create session output template in src/templates/session-template.md

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Generate Session Outline from Prompt (Priority: P1) MVP

**Goal**: Accept natural language prompt and generate structured session outline with encounters, timing, and intensity curve

**Independent Test**: Invoke `/dnd-session "The party must infiltrate a noble's estate"` and verify output contains complete session structure

### Implementation for User Story 1

- [x] T020 [US1] Implement theme detection from prompt keywords in src/services/sessionGenerator.ts
- [x] T021 [US1] Implement encounter type weighting based on detected theme in src/services/sessionGenerator.ts
- [x] T022 [US1] Implement encounterBuilder() function to construct single Encounter in src/services/encounterBuilder.ts
- [x] T023 [US1] Implement buildCombatEncounter() with CR calculation in src/services/encounterBuilder.ts
- [x] T024 [P] [US1] Implement buildSkillChallengeEncounter() with DC/successes in src/services/encounterBuilder.ts
- [x] T025 [P] [US1] Implement buildRoleplayEncounter() in src/services/encounterBuilder.ts
- [x] T026 [P] [US1] Implement buildTrapEncounter() with damage dice in src/services/encounterBuilder.ts
- [x] T027 [P] [US1] Implement buildNonCombatEncounter() in src/services/encounterBuilder.ts
- [x] T028 [US1] Implement calculateIntensityCurve() in src/services/pacingCalculator.ts
- [x] T029 [US1] Implement assignEncounterPhases() to map encounters to intensity phases in src/services/pacingCalculator.ts
- [x] T030 [US1] Implement calculateResourceManagement() in src/services/pacingCalculator.ts
- [x] T031 [US1] Implement generateSessionOutline() orchestrator in src/services/sessionGenerator.ts
- [x] T032 [US1] Implement formatSessionOutput() to render SessionOutline as markdown in src/services/sessionGenerator.ts
- [x] T033 [US1] Create command entry point with argument parsing in src/commands/session.ts
- [x] T034 [US1] Implement default parameter values (party-size=4, party-level=5, duration=4) in src/commands/session.ts
- [x] T035 [US1] Add console output formatting with [Session Generator] prefix in src/commands/session.ts
- [x] T036 [US1] Create slash command definition in .claude/commands/dnd-session.md

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Customize Session Parameters (Priority: P2)

**Goal**: Support --party-size, --party-level, --duration, --focus flags for customized generation

**Independent Test**: Invoke `/dnd-session --party-size 6 --party-level 10 --duration 3 --focus combat "Clear the goblin caves"` and verify scaled output

### Implementation for User Story 2

- [x] T037 [US2] Implement validatePartySize() validation function in src/commands/session.ts
- [x] T038 [P] [US2] Implement validatePartyLevel() validation function in src/commands/session.ts
- [x] T039 [P] [US2] Implement validateDuration() validation function in src/commands/session.ts
- [x] T040 [P] [US2] Implement validateFocus() validation function in src/commands/session.ts
- [x] T041 [US2] Add --party-size argument parsing in src/commands/session.ts
- [x] T042 [P] [US2] Add --party-level argument parsing in src/commands/session.ts
- [x] T043 [P] [US2] Add --duration argument parsing in src/commands/session.ts
- [x] T044 [P] [US2] Add --focus argument parsing in src/commands/session.ts
- [x] T045 [US2] Update encounter type weighting to respect --focus override in src/services/sessionGenerator.ts
- [x] T046 [US2] Update encounter count calculation to respect --duration in src/services/sessionGenerator.ts
- [x] T047 [US2] Update CR/DC scaling to use --party-level in src/services/encounterBuilder.ts
- [x] T048 [US2] Implement large party adjustments per guide Section 7 in src/services/sessionGenerator.ts
- [x] T049 [US2] Update slash command documentation with parameter examples in .claude/commands/dnd-session.md

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Save Session to File (Priority: P3)

**Goal**: Support --output flag to save generated session to markdown file

**Independent Test**: Invoke `/dnd-session "Dragon's lair assault" --output dragon-session.md` and verify file created

### Implementation for User Story 3

- [x] T050 [US3] Implement validateOutputPath() to check .md extension and parent directory in src/commands/session.ts
- [x] T051 [US3] Add --output argument parsing in src/commands/session.ts
- [x] T052 [US3] Implement writeSessionToFile() function in src/commands/session.ts
- [x] T053 [US3] Add file write success/error output messages in src/commands/session.ts
- [x] T054 [US3] Update slash command documentation with --output examples in .claude/commands/dnd-session.md

**Checkpoint**: At this point, User Stories 1, 2, AND 3 should all work independently

---

## Phase 6: User Story 4 - Interactive Session Refinement (Priority: P4)

**Goal**: Support interactive mode for prompting missing parameters and basic refinement

**Independent Test**: Invoke `/dnd-session` without arguments and verify interactive prompts work

### Implementation for User Story 4

- [x] T055 [US4] Implement promptUser() helper using readline/promises in src/commands/session.ts
- [x] T056 [US4] Implement interactive prompt for session theme in src/commands/session.ts
- [x] T057 [US4] Implement interactive prompt for party size in src/commands/session.ts
- [x] T058 [P] [US4] Implement interactive prompt for party level in src/commands/session.ts
- [x] T059 [P] [US4] Implement interactive prompt for duration in src/commands/session.ts
- [x] T060 [P] [US4] Implement interactive prompt for focus type in src/commands/session.ts
- [x] T061 [P] [US4] Implement interactive prompt for output path in src/commands/session.ts
- [x] T062 [US4] Add --quick flag to skip interactive mode in src/commands/session.ts
- [x] T063 [US4] Update slash command documentation with interactive mode description in .claude/commands/dnd-session.md

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T064 Add exit codes per CLI contract (0, 1, 2, 3, 99) in src/commands/session.ts
- [x] T065 Add generation timing metrics output in src/commands/session.ts
- [x] T066 Validate session timing sum within 15% of target duration in src/services/sessionGenerator.ts
- [x] T067 Validate minimum 2-3 encounter type diversity for 3+ hour sessions in src/services/sessionGenerator.ts
- [x] T068 Add DM notes generation (pacing adjustments, alternatives, backups) in src/services/sessionGenerator.ts
- [x] T069 Run quickstart.md validation scenarios manually

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can proceed sequentially in priority order (P1 -> P2 -> P3 -> P4)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after US1 complete - Extends parameter parsing
- **User Story 3 (P3)**: Can start after US1 complete - Extends output handling
- **User Story 4 (P4)**: Can start after US1 complete - Extends input handling

### Within Each User Story

- Models before services
- Services before command entry point
- Core implementation before slash command documentation
- Story complete before moving to next priority

### Parallel Opportunities

- Setup tasks T002-T007 can run in parallel (all different files/interfaces)
- Foundational tasks T009-T012, T015-T018 can run in parallel (lookup tables)
- US1 encounter builder tasks T024-T027 can run in parallel (different encounter types)
- US2 validation tasks T038-T040 can run in parallel
- US2 argument parsing tasks T042-T044 can run in parallel
- US4 prompt tasks T058-T061 can run in parallel

---

## Parallel Example: Phase 1 Setup

```bash
# Launch all model definitions together:
Task: "Create EncounterType type definition in src/models/Encounter.ts"
Task: "Create Encounter interface in src/models/Encounter.ts"
Task: "Create IntensityCurve interface in src/models/SessionOutline.ts"
Task: "Create ResourceManagement interface in src/models/SessionOutline.ts"
Task: "Create SessionOutline interface in src/models/SessionOutline.ts"
Task: "Create SessionParameters interface in src/models/SessionParameters.ts"
```

## Parallel Example: US1 Encounter Builders

```bash
# Launch all encounter type builders together (after T023):
Task: "Implement buildSkillChallengeEncounter() in src/services/encounterBuilder.ts"
Task: "Implement buildRoleplayEncounter() in src/services/encounterBuilder.ts"
Task: "Implement buildTrapEncounter() in src/services/encounterBuilder.ts"
Task: "Implement buildNonCombatEncounter() in src/services/encounterBuilder.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test `/dnd-session "Test prompt"` independently
5. Deploy/demo if ready - basic session generation works

### Incremental Delivery

1. Complete Setup + Foundational -> Foundation ready
2. Add User Story 1 -> Test independently -> Deploy (MVP - basic generation)
3. Add User Story 2 -> Test independently -> Deploy (parameter customization)
4. Add User Story 3 -> Test independently -> Deploy (file output)
5. Add User Story 4 -> Test independently -> Deploy (interactive mode)
6. Complete Polish -> Final release

### Single Developer Strategy

1. Complete Setup (T001-T007) sequentially or in parallel
2. Complete Foundational (T008-T019) - focus on one lookup table at a time
3. Complete US1 (T020-T036) - core session generation
4. Validate MVP works before continuing
5. Complete US2-US4 in priority order
6. Polish phase last

---

## Notes

- [P] tasks = different files or independent functions, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Exit codes: 0=success, 1=validation error, 2=filesystem error, 3=warnings, 99=unexpected
