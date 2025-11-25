# Tasks: D&D Session Design Guide

**Input**: Design documents from `/specs/007-dnd-session-guide/`
**Prerequisites**: plan.md (complete), spec.md (complete), research.md (complete), data-model.md (complete)

**Tests**: No automated tests requested. Validation is manual review against Success Criteria.

**Organization**: Tasks are grouped by user story to enable incremental writing and review.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different sections, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Output file**: `guides/session-design-guide.md`
- **Reference docs**: `specs/007-dnd-session-guide/research.md`, `specs/007-dnd-session-guide/data-model.md`

---

## Phase 1: Setup

**Purpose**: Create directory structure and document skeleton

- [x] T001 Create `guides/` directory at repository root
- [x] T002 Create `guides/session-design-guide.md` with title, table of contents skeleton, and section headers per data-model.md outline

---

## Phase 2: Foundational (Core Sections)

**Purpose**: Write foundational sections that establish context for all user stories

- [x] T003 Write Section 1: Introduction in `guides/session-design-guide.md`
  - Purpose of this guide
  - Target audience (DMs with basic 5E knowledge)
  - How to use this guide
- [x] T004 Write Section 2: What Makes a Good Session in `guides/session-design-guide.md`
  - Core elements of engagement
  - Balance of encounter types
  - Player agency and meaningful choices
  - Pacing and flow overview

**Checkpoint**: Foundation ready - readers understand guide purpose and good session elements

---

## Phase 3: User Story 2 - Encounter Type Reference (Priority: P1)

**Goal**: Provide detailed explanations of each encounter type with practical examples

**Independent Test**: Each Section 4.x can be read independently and provides clear definition, design guidance, and a practical example

### Implementation for User Story 2

- [x] T005 [P] [US2] Write Section 4.1: Combat Encounters in `guides/session-design-guide.md`
  - Challenge Rating basics
  - Action economy explanation
  - Environmental factors
  - Example: Goblin Ambush scenario
- [x] T006 [P] [US2] Write Section 4.2: Skill Challenges in `guides/session-design-guide.md`
  - Structure (X successes before Y failures)
  - DC scaling guidelines
  - Creative skill applications
  - Example: Infiltrating the Castle scenario
- [x] T007 [P] [US2] Write Section 4.3: Roleplay Encounters in `guides/session-design-guide.md`
  - NPC motivation and goals
  - Social dynamics
  - Stakes and consequences
  - Example: Negotiating with the Baron scenario
- [x] T008 [P] [US2] Write Section 4.4: Traps and Hazards in `guides/session-design-guide.md`
  - Detection and disarming mechanics
  - Consequence scaling by level
  - Trap as puzzle vs. trap as hazard
  - Example: The Pressure Plate Corridor scenario
- [x] T009 [P] [US2] Write Section 4.5: Non-Combat Encounters in `guides/session-design-guide.md`
  - Puzzles and logic challenges
  - Exploration and discovery
  - Resource acquisition opportunities
  - Example: The Ancient Riddle Door scenario
- [x] T010 [US2] Write Section 4 introduction paragraph linking all encounter types in `guides/session-design-guide.md`

**Checkpoint**: All 5 encounter types documented with examples (satisfies SC-001)

---

## Phase 4: User Story 3 - Resource Management Guidance (Priority: P2)

**Goal**: Explain the adventuring day framework and provide strategies for resource pressure

**Independent Test**: A DM can apply the resource depletion guidelines to plan how many encounters to include and how to pressure resource-conservative parties

### Implementation for User Story 3

- [x] T011 [US3] Write Section 3: The Adventuring Day Framework in `guides/session-design-guide.md`
  - Official 5E design assumptions (6-8 encounters)
  - Resource depletion as tension mechanism
  - Short rest and long rest pacing
  - Adapting to real session constraints
- [x] T012 [US3] Write Section 5: Resource Management in `guides/session-design-guide.md`
  - Types of resources (HP, spell slots, abilities, consumables)
  - Strategy 1: Encounter Quantity
  - Strategy 2: Encounter Difficulty
  - Strategy 3: Environmental Pressure
  - Troubleshooting resource-conservative parties

**Checkpoint**: Resource management fully covered with 3+ strategies (satisfies SC-002, SC-004)

---

## Phase 5: User Story 4 - Session Pacing and Variety (Priority: P2)

**Goal**: Provide timing guidelines and pacing advice for session flow

**Independent Test**: A DM can estimate encounter count and duration for a 4-hour session and understand how to build intensity

### Implementation for User Story 4

- [x] T013 [US4] Write Section 6: Session Pacing in `guides/session-design-guide.md`
  - Timing guidelines per encounter type
  - Intensity curve (build to climax)
  - Sample 4-hour session structure
  - Adjusting on the fly

**Checkpoint**: Pacing guidance complete with timing recommendations

---

## Phase 6: User Story 1 - Session Planning Reference (Priority: P1)

**Goal**: Ensure the guide works as a practical planning reference

**Note**: US1 is addressed last in writing order because it requires US2-US4 content to exist. However, US1 is P1 priority because it represents the core value proposition of the complete guide.

**Independent Test**: A DM can use the guide to plan a 3-4 hour session with 3+ encounter types

### Implementation for User Story 1

- [x] T014 [US1] Write Section 7: Special Considerations in `guides/session-design-guide.md`
  - Party size adjustments (small/large groups)
  - One-shots vs. campaign sessions
  - Combat-focused vs. RP-focused sessions
  - Dungeon crawls
- [x] T015 [P] [US1] Write Section 8: Quick Reference Tables in `guides/session-design-guide.md`
  - Encounter type summary table
  - DC guidelines table
  - CR quick reference table
  - Pacing cheat sheet table
- [x] T016 [US1] Update Table of Contents with accurate section links in `guides/session-design-guide.md`

**Checkpoint**: Guide is complete and usable as session planning reference (satisfies SC-003)

---

## Phase 7: Polish & Validation

**Purpose**: Final review and cross-cutting improvements

- [x] T017 Review all sections for consistent terminology and tone in `guides/session-design-guide.md`
- [x] T018 Verify all 5E mechanics are accurately referenced (CR, DC, rest rules) in `guides/session-design-guide.md` (SC-006)
- [x] T019 Add internal cross-reference links between related sections in `guides/session-design-guide.md`
- [x] T020 Final validation against Success Criteria checklist:
  - SC-001: Five encounter types with examples - PASS (Section 4 covers all 5 with examples)
  - SC-002: Three resource strategies - PASS (Section 5 covers quantity, difficulty, environmental pressure)
  - SC-003: Usable for session planning - PASS (Section 6 provides 4-hour structure, Section 8 has reference tables)
  - SC-004: Adventuring day framework - PASS (Section 3 dedicated to this topic)
  - SC-005: Self-contained sections - PASS (Each Section 4.x can be read independently)
  - SC-006: Accurate 5E mechanics - PASS (CR, DC, rest rules correctly referenced throughout)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - US2 (Encounter Types) can proceed first
  - US3 (Resource Management) can proceed in parallel with US2
  - US4 (Session Pacing) can proceed in parallel with US2/US3
  - US1 (Planning Reference) depends on US2-US4 for Quick Reference content
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 2 (P1)**: Foundational only - No dependencies on other stories
- **User Story 3 (P2)**: Foundational only - No dependencies on other stories
- **User Story 4 (P2)**: Foundational only - No dependencies on other stories
- **User Story 1 (P1)**: Depends on US2, US3, US4 content existing for Quick Reference tables

### Parallel Opportunities

- All 5 encounter type sections (T005-T009) can be written in parallel
- US2, US3, US4 implementation can proceed in parallel
- Quick Reference tables (T015) can be written in parallel with Special Considerations (T014)

---

## Parallel Example: Encounter Types (User Story 2)

```bash
# Launch all 5 encounter type sections together:
Task: "Write Section 4.1: Combat Encounters in guides/session-design-guide.md"
Task: "Write Section 4.2: Skill Challenges in guides/session-design-guide.md"
Task: "Write Section 4.3: Roleplay Encounters in guides/session-design-guide.md"
Task: "Write Section 4.4: Traps and Hazards in guides/session-design-guide.md"
Task: "Write Section 4.5: Non-Combat Encounters in guides/session-design-guide.md"
```

---

## Implementation Strategy

### MVP First (User Story 2 Only)

1. Complete Phase 1: Setup (T001-T002)
2. Complete Phase 2: Foundational (T003-T004)
3. Complete Phase 3: User Story 2 - Encounter Types (T005-T010)
4. **STOP and VALIDATE**: Review encounter type sections for completeness
5. Guide is usable as encounter type reference

### Incremental Delivery

1. Setup + Foundational -> Document skeleton ready
2. Add US2 (Encounter Types) -> Test independently -> Core reference complete
3. Add US3 (Resource Management) -> Test independently -> Strategic depth added
4. Add US4 (Session Pacing) -> Test independently -> Timing guidance added
5. Add US1 (Planning Reference) -> Test independently -> Quick reference complete
6. Polish -> Final review -> Guide complete

---

## Notes

- [P] tasks = different sections, can be written in parallel
- [Story] label maps task to specific user story for traceability
- Each user story can be reviewed independently after completion
- Commit after each section or logical group
- Stop at any checkpoint to validate progress
- Final output: Single markdown file `guides/session-design-guide.md`
