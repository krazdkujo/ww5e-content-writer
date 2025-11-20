# Implementation Tasks: Enemy Generator Agent

**Feature**: Enemy Generator Agent (002-enemy-generator)
**Branch**: `002-enemy-generator`
**Generated**: 2025-11-20

## Overview

This document contains all implementation tasks for the Enemy Generator Agent, organized by user story priority. Each user story represents an independently testable increment of functionality.

**Implementation Strategy**: MVP-first approach
- **MVP Scope**: User Story 1 only (P1) - Core enemy generation with CR calculation
- **Incremental Delivery**: Add P2, P3, P4 features after MVP validation
- **Independent Testing**: Each user story can be tested in isolation

## Task Summary

- **Total Tasks**: 56
- **Setup Phase**: 8 tasks
- **Foundational Phase**: 7 tasks
- **User Story 1 (P1)**: 12 tasks
- **User Story 2 (P2)**: 9 tasks
- **User Story 3 (P3)**: 8 tasks
- **User Story 4 (P4)**: 7 tasks
- **Polish Phase**: 5 tasks

## Dependencies

### User Story Completion Order

```text
Setup (Phase 1)
    ↓
Foundational (Phase 2) ← MUST complete before user stories
    ↓
    ├─→ User Story 1 (P1) ← MVP - Independent
    │
    ├─→ User Story 2 (P2) ← Depends on US1 (extends generation)
    │
    ├─→ User Story 3 (P3) ← Independent (validation mode)
    │
    └─→ User Story 4 (P4) ← Depends on US1 (scales existing enemies)
```

**Parallel Opportunities**:
- User Story 3 can be developed in parallel with User Story 2 (no dependencies)
- Most tasks within each phase are parallelizable (marked with [P])

---

## Phase 1: Setup

**Goal**: Initialize project structure and install dependencies

**Tasks**:

- [x] T001 Install project dependencies: `npm install` (add Jest, TypeScript, @types/node, @types/jest, ts-node)
- [x] T002 [P] Create TypeScript config file at `tsconfig.json` with strict mode and ES2020 target
- [x] T003 [P] Create Jest config file at `jest.config.js` for TypeScript support
- [x] T004 [P] Create directory structure: `src/agents/`, `src/models/`, `src/services/`, `src/utils/`, `src/config/`
- [x] T005 [P] Create directory structure: `sources/5etools/rules/`, `sources/enemies/`
- [x] T006 [P] Create directory structure: `tests/unit/`, `tests/integration/`, `tests/contract/`
- [x] T007 [P] Create settings directory and placeholder file at `settings/default-theme.json`
- [x] T008 Create package.json scripts: `build`, `test`, `test:watch`, `test:coverage`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Goal**: Implement core infrastructure required by all user stories

**CRITICAL**: All tasks in this phase MUST be completed before starting any user story implementation.

**Tasks**:

- [x] T009 [P] Fetch DMG CR tables from 5e.tools and cache to `sources/5etools/rules/cr-tables.json` with metadata
- [x] T010 [P] Create base CR table types in `src/models/ChallengeRating.ts` (CRTables, CRTableRow interfaces)
- [x] T011 [P] Create PartyProfile model in `src/models/PartyProfile.ts` with validation
- [x] T012 [P] Create EnemyTemplate model in `src/models/EnemyTemplate.ts` with optional fields
- [x] T013 [P] Create DefaultTheme model in `src/models/DefaultTheme.ts` and populate `settings/default-theme.json`
- [x] T014 [P] Create file storage utilities in `src/utils/fileStorage.ts` for atomic writes and directory operations
- [x] T015 [P] Create citation utilities in `src/utils/citations.ts` for 5e.tools reference formatting

---

## Phase 3: User Story 1 - Generate Balanced Enemy for Party (P1) 🎯 MVP

**Story Goal**: DMs can generate a complete, balanced enemy stat block by providing party parameters (size, level, difficulty)

**Why P1**: Core functionality - minimum viable feature that delivers immediate value

**Independent Test Criteria**:
✅ Given party(size=4, level=5, difficulty=medium), agent generates enemy with CR 5 ±0.5
✅ Generated stat block includes all D&D 5E components (AC, HP, abilities, actions)
✅ Offensive and defensive CR average to within 1 of target CR
✅ Stat block saved to `sources/enemies/[name]/v1.md` with metadata

**Acceptance Scenarios** (from spec):
1. Party of 4 level-5 adventurers + medium difficulty → CR 5 enemy following DMG guidelines
2. Party composition provided → enemy has abilities/resistances creating tactical variety
3. CR calculation → offensive and defensive CR average within 1 of target

**Tasks**:

- [x] T016 [P] [US1] Create ChallengeRating model in `src/models/ChallengeRating.ts` with calculation breakdown
- [x] T017 [P] [US1] Create EnemyStatBlock model in `src/models/EnemyStatBlock.ts` with all D&D 5E fields
- [x] T018 [P] [US1] Create BalanceWarning model in `src/models/BalanceWarning.ts` for validation feedback
- [x] T019 [US1] Implement CR calculator in `src/services/crCalculator.ts` using DMG formulas (defensive, offensive, final)
- [x] T020 [US1] Implement target CR determination in `src/services/crCalculator.ts` based on party parameters and encounter difficulty
- [x] T021 [P] [US1] Implement stat block generator in `src/services/statBlockGenerator.ts` for basic enemy creation
- [x] T022 [P] [US1] Implement ability score calculation in `src/services/statBlockGenerator.ts` based on CR
- [x] T023 [P] [US1] Implement action generation in `src/services/statBlockGenerator.ts` (Multiattack, basic attacks)
- [x] T024 [P] [US1] Create markdown formatter in `src/utils/markdownFormatter.ts` for D&D 5E stat block format
- [x] T025 [US1] Create version history service in `src/services/versionHistory.ts` for saving and tracking enemy versions
- [x] T026 [US1] Create EnemyMetadata model in `src/models/EnemyMetadata.ts` for version tracking
- [x] T027 [US1] Create EnemyGeneratorAgent in `src/agents/enemyGenerator.ts` integrating all services for basic generation

**Parallel Execution Example** (US1):
```bash
# Can run in parallel (different files):
- T016, T017, T018, T019 (models and calculator)
- T021, T022, T023 (stat block generator components)
- T024, T025, T026 (utilities and metadata)

# Must run sequentially:
- T027 (depends on all above being complete)
```

---

## Phase 4: User Story 2 - Customize Enemy Theme and Abilities (P2)

**Story Goal**: DMs can provide templates with theme details and custom abilities to generate thematically appropriate enemies

**Why P2**: Adds creative value and uniqueness, but generic balanced enemies (US1) already deliver core value

**Independent Test Criteria**:
✅ Given template(theme="lightning elemental", abilities=[teleport, shock]), agent generates enemy with lightning damage and teleport ability
✅ Given no template, agent uses default theme from `settings/default-theme.json`
✅ Given conflicting template requirements, agent resolves conflicts and notes trade-offs
✅ Custom abilities included as-written with balance warnings

**Acceptance Scenarios** (from spec):
1. Template with theme specs → abilities/resistances align with template and settings baseline
2. No template → agent uses default theme document from settings
3. Conflicting requirements → agent prioritizes and notes trade-offs
4. Custom abilities (even overpowered) → included as-written with warnings

**Tasks**:

- [ ] T028 [P] [US2] Implement theme resolver in `src/services/themeResolver.ts` for cascading template→settings→fallback resolution
- [ ] T029 [P] [US2] Extend stat block generator in `src/services/statBlockGenerator.ts` to accept theme guidance for damage types and resistances
- [ ] T030 [P] [US2] Implement custom ability integration in `src/services/statBlockGenerator.ts` to include template abilities as-written
- [ ] T031 [P] [US2] Create balance validator in `src/services/balanceValidator.ts` with warning rules for custom abilities
- [ ] T032 [P] [US2] Implement warning rule: instant kill detection in `src/services/balanceValidator.ts`
- [ ] T033 [P] [US2] Implement warning rule: teleport range validation in `src/services/balanceValidator.ts`
- [ ] T034 [P] [US2] Implement warning rule: unlimited use ability detection in `src/services/balanceValidator.ts`
- [ ] T035 [US2] Update markdown formatter in `src/utils/markdownFormatter.ts` to embed balance warnings as HTML comments
- [ ] T036 [US2] Update EnemyGeneratorAgent in `src/agents/enemyGenerator.ts` to integrate theme resolution and validation

**Parallel Execution Example** (US2):
```bash
# Can run in parallel:
- T028, T029, T030, T031 (theme resolver, stat generator, validator)
- T032, T033, T034 (warning rules - independent)

# Must run sequentially:
- T035, T036 (depend on validation being complete)
```

---

## Phase 5: User Story 3 - Validate Existing Enemy Balance (P3)

**Story Goal**: DMs can submit manually-created enemies for balance validation and receive feedback with adjustment suggestions

**Why P3**: Useful but less critical - external tools exist for this

**Independent Test Criteria**:
✅ Given over-powered enemy (CR 10 damage, CR 5 defenses), agent identifies imbalance and suggests adjustments
✅ Given balanced enemy, agent confirms CR accuracy
✅ Agent calculates actual CR using DMG formulas and compares to stated CR

**Acceptance Scenarios** (from spec):
1. Manually-created stat block → agent calculates actual CR and compares to stated CR
2. Imbalanced enemy → agent identifies over-budget elements and suggests adjustments
3. Balanced enemy → agent confirms CR accuracy

**Tasks**:

- [ ] T037 [P] [US3] Create EnemyStatBlockParser in `src/utils/enemyParser.ts` to parse markdown stat blocks into EnemyStatBlock model
- [ ] T038 [P] [US3] Implement validation mode in CR calculator in `src/services/crCalculator.ts` to analyze existing enemies
- [ ] T039 [P] [US3] Create balance analysis service in `src/services/balanceAnalyzer.ts` to compare actual vs stated CR
- [ ] T040 [P] [US3] Implement adjustment suggestions in `src/services/balanceAnalyzer.ts` for over/under-budget enemies
- [ ] T041 [P] [US3] Create validation report formatter in `src/utils/validationReportFormatter.ts` for human-readable feedback
- [ ] T042 [US3] Add validation mode to EnemyGeneratorAgent in `src/agents/enemyGenerator.ts` with validate() method
- [ ] T043 [US3] Extend balance validator in `src/services/balanceValidator.ts` to detect stat block structural issues
- [ ] T044 [US3] Update version history service in `src/services/versionHistory.ts` to support importing validated enemies

**Parallel Execution Example** (US3):
```bash
# Can run in parallel (US3 is independent of US2):
- T037, T038, T039, T040, T041 (parser, calculator, analyzer, formatter)

# Must run sequentially:
- T042, T043, T044 (integration tasks)
```

---

## Phase 6: User Story 4 - Adjust Enemy for Encounter Context (P4)

**Story Goal**: DMs can scale enemies up (solo boss) or down (minion swarms) based on encounter context

**Why P4**: Polish feature - most DMs can manually adjust HP/damage for basic scaling

**Independent Test Criteria**:
✅ Given CR 5 enemy + "solo boss" context, agent adds legendary actions/resistances and increases CR appropriately
✅ Given CR 5 enemy + "minion" context, agent reduces HP/damage to appropriate levels
✅ Given party status "low resources", agent adjusts effective CR downward

**Acceptance Scenarios** (from spec):
1. Solo boss context → agent adds legendary actions, resistances, lair actions
2. Minion context → agent reduces HP and damage to CR-appropriate levels
3. Low resources context → effective CR reduced to account for disadvantage

**Tasks**:

- [ ] T045 [P] [US4] Create EncounterContext model in `src/models/EncounterContext.ts` with context types (solo, minion, low-resources)
- [ ] T046 [P] [US4] Implement legendary action generator in `src/services/legendaryActionGenerator.ts` for solo boss scaling
- [ ] T047 [P] [US4] Implement minion scaler in `src/services/minionScaler.ts` to reduce HP and damage
- [ ] T048 [P] [US4] Implement context-based CR adjustment in `src/services/crCalculator.ts` for effective CR calculation
- [ ] T049 [US4] Extend stat block generator in `src/services/statBlockGenerator.ts` to apply scaling transformations
- [ ] T050 [US4] Add context parameter to EnemyGeneratorAgent in `src/agents/enemyGenerator.ts` for encounter-aware generation
- [ ] T051 [US4] Update version history metadata in `src/models/EnemyMetadata.ts` to track context used for each version

**Parallel Execution Example** (US4):
```bash
# Can run in parallel:
- T045, T046, T047, T048 (model, legendary generator, minion scaler, CR adjuster)

# Must run sequentially:
- T049, T050, T051 (integration tasks)
```

---

## Phase 7: Polish & Cross-Cutting Concerns

**Goal**: Testing, error handling, and final polish

**Tasks**:

- [ ] T052 [P] Implement contract validation tests in `tests/contract/enemyGenerator.contract.test.ts` using JSON schemas
- [ ] T053 [P] Create integration tests in `tests/integration/enemyGeneration.test.ts` for end-to-end generation
- [ ] T054 [P] Add error handling and validation to all services with EnemyGeneratorError custom error class
- [ ] T055 Add CLI wrapper (optional) in `src/cli/enemyGenerator.cli.ts` for command-line usage
- [ ] T056 Update project documentation with usage examples and API reference

---

## Task Checklist Format Legend

- `[ ]` - Task checkbox (incomplete)
- `[x]` - Task checkbox (complete)
- `T###` - Sequential task ID for tracking
- `[P]` - Task is parallelizable (no dependencies on incomplete tasks in same phase)
- `[US#]` - User story label (US1, US2, US3, US4) indicating which story this task belongs to

**Example**: `- [ ] T012 [P] [US1] Create model in src/models/User.ts`

---

## Implementation Notes

### MVP Scope (User Story 1 Only)

For initial release, implement only Phase 1, Phase 2, and Phase 3 (User Story 1):
- Total MVP tasks: 27 (8 setup + 7 foundational + 12 US1)
- Delivers core value: Generate balanced enemies from party parameters
- Validates architecture before adding complexity

### Post-MVP Increments

After MVP validation:
1. **Increment 2**: Add User Story 2 (9 tasks) - Theme customization
2. **Increment 3a**: Add User Story 3 (8 tasks) - Validation mode (parallel with Increment 3b)
3. **Increment 3b**: Add User Story 4 (7 tasks) - Context scaling (parallel with Increment 3a)
4. **Final Polish**: Add Phase 7 tasks (5 tasks)

### Testing Strategy

Testing is embedded in implementation tasks rather than separate test-first phases:
- **Contract tests** (T052): Validate agent I/O against JSON schemas
- **Integration tests** (T053): End-to-end generation scenarios
- **Manual validation**: After each user story, use quickstart.md examples to verify

### Parallel Development

Maximum parallelization within each phase:
- **Setup (Phase 1)**: 6 of 8 tasks parallelizable
- **Foundational (Phase 2)**: 7 of 7 tasks parallelizable (must complete as group before user stories)
- **US1 (Phase 3)**: 9 of 12 tasks parallelizable
- **US2 (Phase 4)**: 8 of 9 tasks parallelizable
- **US3 (Phase 5)**: 7 of 8 tasks parallelizable
- **US4 (Phase 6)**: 6 of 7 tasks parallelizable

### Success Metrics (from spec.md SC-001 through SC-008)

Validate these after each user story:
- **SC-001**: CR variance ≤ ±0.5 (US1)
- **SC-002**: 90% of medium encounters consume 20-30% party resources (US1)
- **SC-003**: Generation time < 30 seconds (US1)
- **SC-004**: Validation accuracy 95% (US3)
- **SC-005**: 100% theme alignment (US2)
- **SC-006**: Enemies usable without manual adjustments (US1, US2)
- **SC-007**: 2-3 tactical abilities per enemy (US1)
- **SC-008**: Version history with rollback support (US1)

---

## Next Steps

1. **Start with MVP**: Implement T001-T027 (Setup + Foundational + US1)
2. **Validate MVP**: Test against US1 acceptance scenarios
3. **Increment**: Add US2, then US3/US4 in parallel
4. **Polish**: Complete Phase 7 for production readiness

Use `/speckit.implement` to begin task execution.
