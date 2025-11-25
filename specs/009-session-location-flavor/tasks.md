# Tasks: Session Location and Encounter Flavor

**Input**: Design documents from `/specs/009-session-location-flavor/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested in specification. Manual testing via command invocation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create new model files and service stubs

- [x] T001 [P] Create LocationOverview model file with interfaces in src/models/LocationOverview.ts
- [x] T002 [P] Create FlavorText model file with interfaces in src/models/FlavorText.ts
- [x] T003 [P] Create NamedEntity model file with interfaces in src/models/NamedEntity.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend existing models that all user stories depend on

**CRITICAL**: User story implementation requires these extensions to existing models

- [x] T004 Extend Encounter interface with area, flavorText, namedEntities, transitionToNext fields in src/models/Encounter.ts
- [x] T005 Extend SessionOutline interface with locationOverview field in src/models/SessionOutline.ts
- [x] T006 Create service stub files for new generators in src/services/ (locationGenerator.ts, flavorTextGenerator.ts, nameGenerator.ts)

**Checkpoint**: Model extensions complete - user story implementation can begin

---

## Phase 3: User Story 1 - Location Details for Session Setting (Priority: P1)

**Goal**: Generate overall location overview and unique area names/descriptions for each encounter

**Independent Test**: Invoke `/dnd-session "The party explores a sunken temple to retrieve a cursed artifact"` and verify output includes overall location description plus specific area details for each encounter

### Implementation for User Story 1

- [x] T007 [P] [US1] Implement EnvironmentalFeature interface and SensoryDetail interface in src/models/LocationOverview.ts
- [x] T008 [P] [US1] Add theme-to-location mapping constants (dungeon, wilderness, urban, etc.) in src/services/locationGenerator.ts
- [x] T009 [US1] Implement generateLocationOverview() function per contract in src/services/locationGenerator.ts
- [x] T010 [US1] Implement generateEnvironmentalFeatures() function with 3-5 features per theme in src/services/locationGenerator.ts
- [x] T011 [US1] Implement generateSensoryDetails() function ensuring different senses in src/services/locationGenerator.ts
- [x] T012 [US1] Implement generateEncounterArea() function with unique area names per encounter type/phase in src/services/locationGenerator.ts
- [x] T013 [US1] Implement validateUniqueAreaNames() function to ensure no duplicate names in src/services/locationGenerator.ts
- [x] T014 [US1] Integrate generateLocationOverview() call into generateSessionOutline() in src/services/sessionGenerator.ts
- [x] T015 [US1] Integrate generateEncounterArea() call into buildEncounters() function in src/services/sessionGenerator.ts
- [x] T016 [US1] Add Location section formatting to formatSessionOutput() in src/services/sessionGenerator.ts
- [x] T017 [US1] Add area name and description formatting to formatEncounter() in src/services/sessionGenerator.ts

**Checkpoint**: Sessions now include location overview and unique area names - verify with test prompt

---

## Phase 4: User Story 2 - Encounter Flavor Text for DMs (Priority: P1)

**Goal**: Generate read-aloud flavor text (2-4 sentences, second person) for each encounter

**Independent Test**: Generate a session and verify each encounter contains clearly marked "Read Aloud" section with descriptive prose suitable for reading to players

### Implementation for User Story 2

- [x] T018 [P] [US2] Implement FlavorText interface with tone enum in src/models/FlavorText.ts
- [x] T019 [P] [US2] Add flavor text template patterns by encounter type in src/services/flavorTextGenerator.ts
- [x] T020 [US2] Implement determineTone() function mapping encounter type/phase/intensity to tone in src/services/flavorTextGenerator.ts
- [x] T021 [US2] Implement isSecondPerson() validation function in src/services/flavorTextGenerator.ts
- [x] T022 [US2] Implement validateFlavorText() ensuring 2-4 sentences and second person in src/services/flavorTextGenerator.ts
- [x] T023 [US2] Implement generateFlavorText() function per contract in src/services/flavorTextGenerator.ts
- [x] T024 [US2] Integrate generateFlavorText() call into buildEncounters() in src/services/sessionGenerator.ts
- [x] T025 [US2] Add "Read Aloud" blockquote formatting to formatEncounter() in src/services/sessionGenerator.ts

**Checkpoint**: Sessions now include read-aloud flavor text for each encounter - verify second person and 2-4 sentences

---

## Phase 5: User Story 3 - Creative Entity Naming (Priority: P2)

**Goal**: Generate evocative names for creatures/NPCs avoiding generic patterns like "Splash" or "Guard 1"

**Independent Test**: Generate a session with elemental creatures and verify names like "Surging Tide" or "The Drowned Herald" rather than "Water Elemental"

### Implementation for User Story 3

- [x] T026 [P] [US3] Implement EntityCategory type and NamedEntity interface in src/models/NamedEntity.ts
- [x] T027 [P] [US3] Add GENERIC_NAME_PATTERNS regex array for rejection in src/services/nameGenerator.ts
- [x] T028 [P] [US3] Add NAMING_PATTERNS object with templates per EntityCategory in src/services/nameGenerator.ts
- [x] T029 [US3] Implement isGenericName() validation function in src/services/nameGenerator.ts
- [x] T030 [US3] Implement validateNotGeneric() returning validation result in src/services/nameGenerator.ts
- [x] T031 [US3] Implement generateEntityName() function per contract in src/services/nameGenerator.ts
- [x] T032 [US3] Implement generateGroupName() for multiple entity groups in src/services/nameGenerator.ts
- [x] T033 [US3] Integrate entity name generation into buildEncounters() for combat/roleplay encounters in src/services/sessionGenerator.ts
- [x] T034 [US3] Add named entities formatting to formatEncounter() in src/services/sessionGenerator.ts

**Checkpoint**: Sessions now include creative entity names - verify no generic patterns appear

---

## Phase 6: User Story 4 - Location Transitions (Priority: P3)

**Goal**: Generate brief transition descriptions between sequential encounters

**Independent Test**: Generate multi-encounter session and verify transitions describe travel, environmental changes between areas

### Implementation for User Story 4

- [x] T035 [P] [US4] Implement Transition interface in src/models/FlavorText.ts
- [x] T036 [US4] Implement generateTransition() function per contract in src/services/flavorTextGenerator.ts
- [x] T037 [US4] Add transition generation loop in generateSessionOutline() for all but last encounter in src/services/sessionGenerator.ts
- [x] T038 [US4] Add transition formatting to formatEncounter() showing "Transition to next" in src/services/sessionGenerator.ts

**Checkpoint**: Sessions now include transitions between encounters - verify narrative flow

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final integration, validation, and cleanup

- [x] T039 Verify all location descriptions include at least 3 environmental features (SC-001)
- [x] T040 Verify all encounters have unique area names within session (SC-002)
- [x] T041 Verify all flavor text is 2-4 sentences in second person (SC-003)
- [x] T042 Verify no generic name patterns pass validation (SC-004)
- [x] T043 Run full session generation with test prompts from quickstart.md
- [x] T044 Update slash command documentation if output format changed in .claude/commands/dnd-session.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational completion
  - US1 and US2 are both P1 priority and can proceed in parallel
  - US3 (P2) can start after Foundational but recommended after US1
  - US4 (P3) depends on US2 for Transition interface, recommended last
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies on other stories - LocationOverview and EncounterArea are independent
- **User Story 2 (P1)**: No dependencies on other stories - FlavorText is independent, but uses EncounterArea from US1 for context
- **User Story 3 (P2)**: No dependencies on other stories - NamedEntity is independent
- **User Story 4 (P3)**: Shares FlavorText model file with US2 - implements Transition interface

### Within Each User Story

- Models/interfaces before service functions
- Service functions before integration into sessionGenerator
- Integration before formatting updates

### Parallel Opportunities

Within Setup (Phase 1):
- T001, T002, T003 can all run in parallel (different files)

Within User Story 1:
- T007, T008 can run in parallel
- T009-T013 must be sequential (function dependencies)
- T014-T017 must be sequential (integration order)

Within User Story 2:
- T018, T019 can run in parallel
- T020-T023 must be sequential
- T024-T025 sequential integration

Within User Story 3:
- T026, T027, T028 can all run in parallel
- T029-T032 sequential (validation before generation)
- T033-T034 sequential integration

---

## Parallel Example: Phase 1 Setup

```bash
# Launch all model file creation together:
Task: "Create LocationOverview model file in src/models/LocationOverview.ts"
Task: "Create FlavorText model file in src/models/FlavorText.ts"
Task: "Create NamedEntity model file in src/models/NamedEntity.ts"
```

## Parallel Example: User Story 1 Initial Tasks

```bash
# Launch initial model and constants together:
Task: "Implement EnvironmentalFeature interface in src/models/LocationOverview.ts"
Task: "Add theme-to-location mapping constants in src/services/locationGenerator.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup (model files)
2. Complete Phase 2: Foundational (extend existing models)
3. Complete Phase 3: User Story 1 (location overview and areas)
4. Complete Phase 4: User Story 2 (flavor text)
5. **STOP and VALIDATE**: Test session generation with location and flavor
6. Deploy/demo if core functionality works

### Incremental Delivery

1. Setup + Foundational -> Model structure ready
2. Add User Story 1 -> Sessions have locations -> Can demo
3. Add User Story 2 -> Sessions have read-aloud text -> Can demo
4. Add User Story 3 -> Sessions have creative names -> Can demo
5. Add User Story 4 -> Sessions have transitions -> Full feature complete

### Story Independence

Each user story adds to the session output without breaking previous functionality:
- US1: Adds `locationOverview` to SessionOutline, `area` to Encounter
- US2: Adds `flavorText` to Encounter
- US3: Adds `namedEntities` to Encounter
- US4: Adds `transitionToNext` to Encounter

All fields are optional/additive - existing session generation continues to work if any story is incomplete.

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story
- US1 and US2 are both P1 priority - complete both for MVP
- No external dependencies required - uses existing project infrastructure
- Session output format extends existing markdown structure
- Backward compatible with existing session generation
