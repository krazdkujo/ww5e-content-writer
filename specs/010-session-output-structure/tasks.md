# Tasks: Session Output Structure

**Input**: Design documents from `/specs/010-session-output-structure/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/cli-contract.md, quickstart.md

**Tests**: Manual validation via command execution (existing pattern) - no automated tests required.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, output to `sessions/` at repository root
- All imports use `.js` extension (ES modules)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create foundational utilities and models required by all user stories

- [x] T001 [P] Create slug generation utility with truncation and collision handling in src/utils/slugGenerator.ts
- [x] T002 [P] Create SessionFolder interface and EnemyStatBlockRef type in src/models/SessionFolder.ts
- [x] T003 [P] Create DMNotesDocument interface and related types (CharacterNote, Secret, PlotHook) in src/models/DMNotesDocument.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core output writer service that orchestrates all file output

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Create sessionOutputWriter.ts skeleton with writeSessionFolder() signature in src/services/sessionOutputWriter.ts
- [x] T005 Implement folder path resolution logic (slug generation, conflict handling) in src/services/sessionOutputWriter.ts
- [x] T006 Implement base directory creation (sessions/{slug}/) in src/services/sessionOutputWriter.ts
- [x] T007 Add SessionFolder metadata return structure in src/services/sessionOutputWriter.ts

**Checkpoint**: Foundation ready - writeSessionFolder() can create empty session folders

---

## Phase 3: User Story 1 - Organized Session Subfolder Output (Priority: P1)

**Goal**: Generate sessions into organized subfolders with session.md as the main document

**Independent Test**: Run `/dnd-session "Ambush at the mountain pass"` and verify a folder is created at `sessions/ambush-at-the-mountain-pass/` containing `session.md`

### Implementation for User Story 1

- [x] T008 [US1] Implement session.md file writing in src/services/sessionOutputWriter.ts (calls formatSessionOutput)
- [x] T009 [US1] Add --output parameter validation for custom folder names in src/commands/session.ts
- [x] T010 [US1] Implement output mode detection (terminal vs folder) based on --quick flag in src/commands/session.ts
- [x] T011 [US1] Integrate writeSessionFolder() call in main() when folder output mode in src/commands/session.ts
- [x] T012 [US1] Update console output to show folder creation progress and results in src/commands/session.ts
- [x] T013 [US1] Handle filesystem errors with EXIT_FILESYSTEM_ERROR code in src/commands/session.ts

**Checkpoint**: Sessions generate to folders with session.md; --quick still outputs to terminal

---

## Phase 4: User Story 2 - Enemy Stat Blocks Folder (Priority: P1)

**Goal**: Generate stat blocks for combat enemies in enemies/ subfolder

**Independent Test**: Generate a session with combat encounters and verify `enemies/` folder exists with markdown stat blocks for each unique enemy

### Implementation for User Story 2

- [x] T014 [P] [US2] Create statBlockResolver.ts with resolveStatBlocks() function signature in src/services/statBlockResolver.ts
- [x] T015 [US2] Implement cache lookup for enemy stat blocks in sources/5etools/monsters/ in src/services/statBlockResolver.ts
- [x] T016 [US2] Implement CR estimation from entity role and party level in src/services/statBlockResolver.ts
- [x] T017 [US2] Implement generateStatBlock() that invokes EnemyGeneratorAgent for missing entries in src/services/statBlockResolver.ts
- [x] T018 [US2] Implement formatCachedStatBlock() for cache hits in src/services/statBlockResolver.ts
- [x] T019 [US2] Add combat entity extraction from encounters (filter type === 'combat') in src/services/sessionOutputWriter.ts
- [x] T020 [US2] Implement enemies/ directory creation (only when combat encounters exist) in src/services/sessionOutputWriter.ts
- [x] T021 [US2] Implement stat block file writing loop with deduplication in src/services/sessionOutputWriter.ts
- [x] T022 [US2] Update console output to show resolved enemies ([cache] vs [generated]) in src/commands/session.ts
- [x] T023 [US2] Ensure empty enemies/ folder is not created when no combat encounters (FR-008) in src/services/sessionOutputWriter.ts

**Checkpoint**: Combat sessions include enemies/ folder with stat blocks; non-combat sessions omit folder

---

## Phase 5: User Story 3 - DM Setting Notes Document (Priority: P1)

**Goal**: Generate dm-notes.md with DM-only setting information

**Independent Test**: Generate a session and verify `dm-notes.md` exists with at least 3 categories (setting background, session management, contingencies)

### Implementation for User Story 3

- [x] T024 [P] [US3] Create dmNotesGenerator.ts with generateDMNotesDocument() signature in src/services/dmNotesGenerator.ts
- [x] T025 [US3] Implement extractSettingBackground() from LocationOverview in src/services/dmNotesGenerator.ts
- [x] T026 [US3] Implement extractCharacterNotes() from encounter namedEntities in src/services/dmNotesGenerator.ts
- [x] T027 [US3] Implement generateMotivation() based on entity role in src/services/dmNotesGenerator.ts
- [x] T028 [US3] Implement extractSecrets() from environmental features with mechanical notes in src/services/dmNotesGenerator.ts
- [x] T029 [US3] Implement generatePlotHooks() for future adventure connections in src/services/dmNotesGenerator.ts
- [x] T030 [US3] Implement formatDMNotesMarkdown() to render all sections in src/services/dmNotesGenerator.ts
- [x] T031 [US3] Add dm-notes.md file writing in src/services/sessionOutputWriter.ts
- [x] T032 [US3] Validate dm-notes.md has at least 3 populated sections (SC-003) in src/services/dmNotesGenerator.ts

**Checkpoint**: All sessions include dm-notes.md with structured DM-only content

---

## Phase 6: User Story 4 - Session Index/Manifest (Priority: P3)

**Goal**: Generate README.md index with links to all session components

**Independent Test**: Generate a session and verify `README.md` exists with working links to session.md, dm-notes.md, and all enemy stat blocks

### Implementation for User Story 4

- [x] T033 [US4] Implement generateIndexMarkdown() with session title and timestamp in src/services/sessionOutputWriter.ts
- [x] T034 [US4] Add Contents section with links to session.md and dm-notes.md in src/services/sessionOutputWriter.ts
- [x] T035 [US4] Add Enemies section listing all stat blocks with CR and relative links in src/services/sessionOutputWriter.ts
- [x] T036 [US4] Add README.md file writing in src/services/sessionOutputWriter.ts
- [x] T037 [US4] Ensure index omits Enemies section when no combat encounters in src/services/sessionOutputWriter.ts

**Checkpoint**: All sessions include README.md with navigation to all components

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T038 [P] Add JSDoc comments to all new exported functions in src/services/*.ts
- [x] T039 [P] Add JSDoc comments to all new interfaces in src/models/*.ts
- [x] T040 Update dnd-session slash command documentation with folder output behavior in .claude/commands/dnd-session.md
- [x] T041 Run manual validation: test quickstart.md scenarios (interactive, --quick, --quick --output)
- [x] T042 Verify backward compatibility: --quick without --output still outputs to terminal only

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on T001-T003 from Setup
- **User Story 1 (Phase 3)**: Depends on Phase 2 completion
- **User Story 2 (Phase 4)**: Depends on Phase 2 completion; can run parallel to US1
- **User Story 3 (Phase 5)**: Depends on Phase 2 completion; can run parallel to US1/US2
- **User Story 4 (Phase 6)**: Depends on US1, US2, US3 for index content
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Foundation only - establishes folder output pattern
- **User Story 2 (P1)**: Foundation only - adds enemies/ subfolder
- **User Story 3 (P1)**: Foundation only - adds dm-notes.md
- **User Story 4 (P3)**: US1 + US2 + US3 - index references all components

### Within Each User Story

- Models/interfaces (Phase 1) before services
- Core service logic before command integration
- Command integration includes console output updates

### Parallel Opportunities

**Phase 1 (All parallel):**
```
T001 slugGenerator.ts
T002 SessionFolder.ts  } All can run in parallel
T003 DMNotesDocument.ts
```

**After Phase 2 (User Stories 1-3 can parallel):**
```
US1: T008-T013 (folder output)
US2: T014-T023 (enemies folder) } Can run in parallel
US3: T024-T032 (DM notes)
```

**Phase 7 (Documentation parallel):**
```
T038 JSDoc for services
T039 JSDoc for models  } Can run in parallel
```

---

## Parallel Example: Setup Phase

```bash
# Launch all setup tasks together:
Task: "Create slug generation utility in src/utils/slugGenerator.ts"
Task: "Create SessionFolder interface in src/models/SessionFolder.ts"
Task: "Create DMNotesDocument interface in src/models/DMNotesDocument.ts"
```

## Parallel Example: User Stories 1-3 (After Foundation)

```bash
# Developer A: User Story 1
Task: "T008 [US1] Implement session.md file writing"
Task: "T009 [US1] Add --output parameter validation"
...

# Developer B: User Story 2
Task: "T014 [US2] Create statBlockResolver.ts"
Task: "T015 [US2] Implement cache lookup"
...

# Developer C: User Story 3
Task: "T024 [US3] Create dmNotesGenerator.ts"
Task: "T025 [US3] Implement extractSettingBackground"
...
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T007)
3. Complete Phase 3: User Story 1 (T008-T013)
4. **STOP and VALIDATE**: Test `/dnd-session "test"` creates folder with session.md
5. Deploy/demo if ready - sessions now output to organized folders

### Incremental Delivery

1. Setup + Foundational -> Foundation ready
2. Add User Story 1 -> Sessions go to folders (MVP!)
3. Add User Story 2 -> Enemies included (major value add)
4. Add User Story 3 -> DM notes included (complete DM package)
5. Add User Story 4 -> Index added (polish)
6. Each story adds value without breaking previous stories

### Recommended Order (Solo Developer)

1. Phase 1: Setup (3 tasks, parallel)
2. Phase 2: Foundational (4 tasks, sequential)
3. Phase 3: US1 (6 tasks) - establishes pattern
4. Phase 5: US3 (9 tasks) - simpler than US2
5. Phase 4: US2 (10 tasks) - most complex
6. Phase 6: US4 (5 tasks) - depends on others
7. Phase 7: Polish (5 tasks)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- All imports must use `.js` extension (ES modules)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- EnemyGeneratorAgent import: `../agents/enemyGenerator.js`
