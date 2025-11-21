# Tasks: Standardize Slash Command Naming

**Input**: Design documents from `/specs/004-rename-slash-commands/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are not required for this feature - this is a file rename and reference update operation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- Command definitions: `.claude/commands/`
- Documentation: `specs/003-npc-slash-command/`

---

## Phase 1: Setup (Pre-Rename Verification)

**Purpose**: Verify current state and prepare for rename operation

- [X] T001 Verify .claude/commands/npc.md exists and is readable
- [X] T002 Verify .claude/commands/dnd-npc.md does NOT exist (prevent name collision)
- [X] T003 Run comprehensive grep search to identify all references to /npc command
- [X] T004 Verify test suite passes before making changes (npm test)

**Checkpoint**: Current state verified - ready for rename operation

---

## Phase 2: User Story 1 - Consistent Command Discovery (Priority: P1) 🎯 MVP

**Goal**: Rename /npc to /dnd-npc so all D&D commands follow the /dnd- prefix pattern, enabling users to discover all D&D commands by typing /dnd- and using autocomplete.

**Independent Test**:
1. List all files in .claude/commands/ and verify dnd-npc.md exists and npc.md does not exist
2. Attempt to execute /dnd-npc command and verify it works
3. Verify all D&D commands (/dnd-npc, /dnd-research, /dnd-flavor, /dnd-validate) follow the /dnd- pattern

### Implementation for User Story 1

- [X] T005 [US1] Rename .claude/commands/npc.md to .claude/commands/dnd-npc.md
- [X] T006 [US1] Update command references in src/commands/npc.ts (update any /npc string literals or comments)
- [X] T007 [US1] Update command references in tests/integration/npcCommand.test.ts (update test descriptions and command invocations)
- [X] T008 [US1] Verify renamed command executes successfully with /dnd-npc invocation
- [X] T009 [US1] Verify old /npc command returns "command not found" error
- [X] T010 [US1] Run test suite to verify no regressions (npm test)

**Checkpoint**: Command renamed and functional. Users can now discover /dnd-npc alongside /dnd-research, /dnd-flavor, and /dnd-validate.

---

## Phase 3: User Story 2 - Backwards Compatibility Notice (Priority: P2)

**Goal**: Update all documentation so users with existing workflows can easily map old command names to new names and understand the migration path.

**Independent Test**:
1. Read specs/003-npc-slash-command/ documentation files and verify all references use /dnd-npc
2. Search project for remaining /npc references (excluding historical/current feature docs) and verify none found
3. Verify quickstart guides show correct new command usage

### Implementation for User Story 2

- [X] T011 [P] [US2] Update command references in specs/003-npc-slash-command/spec.md
- [X] T012 [P] [US2] Update command references in specs/003-npc-slash-command/plan.md
- [X] T013 [P] [US2] Update command references in specs/003-npc-slash-command/quickstart.md
- [X] T014 [P] [US2] Update command references in specs/003-npc-slash-command/tasks.md
- [X] T015 [P] [US2] Update command references in specs/003-npc-slash-command/research.md
- [X] T016 [P] [US2] Update command references in specs/003-npc-slash-command/data-model.md
- [X] T017 [P] [US2] Update command references in specs/003-npc-slash-command/contracts/npc-command-interface.md
- [X] T018 [US2] Run final grep search to verify no orphaned /npc references remain (excluding specs/004-rename-slash-commands/)
- [X] T019 [US2] Verify all usage examples in documentation reflect new /dnd-npc command

**Checkpoint**: All documentation updated. Users reviewing docs will see consistent /dnd-npc usage and understand the migration path.

---

## Phase 4: User Story 3 - Future Command Consistency (Priority: P3)

**Goal**: Document the naming convention clearly so all future D&D commands automatically follow the /dnd- prefix pattern.

**Independent Test**:
1. Read README.md and verify it documents the /dnd- naming convention
2. Verify the convention is explained with examples of future commands
3. Check that the convention is easy to find and understand

### Implementation for User Story 3

- [X] T020 [US3] Add naming convention section to README.md explaining /dnd- prefix for D&D commands
- [X] T021 [US3] Document examples of future D&D commands that should follow the pattern (/dnd-monster, /dnd-spell, /dnd-encounter)
- [X] T022 [US3] Add note to CLAUDE.md about the /dnd- naming convention for future development
- [X] T023 [US3] Verify naming convention is clearly explained with rationale (discoverability, consistency)

**Checkpoint**: Naming convention documented. Future developers will understand the pattern and apply it to new D&D commands.

---

## Phase 5: Polish & Final Validation

**Purpose**: Final verification that all success criteria are met

- [X] T024 [P] Run full test suite and verify all tests pass (npm test)
- [X] T025 [P] Run type checking and verify no errors (npm run type-check)
- [X] T026 Verify Success Criterion SC-001: All D&D-related commands are invokable with /dnd- prefix
- [X] T027 Verify Success Criterion SC-002: Zero D&D-related commands remain without /dnd- prefix
- [X] T028 Verify Success Criterion SC-003: All project management commands (speckit.*) continue to work
- [X] T029 Verify Success Criterion SC-004: Command help documentation accurately reflects renamed command
- [X] T030 Verify Success Criterion SC-005: Users can discover all D&D commands by typing /dnd- and tab completing
- [X] T031 Verify Success Criterion SC-006: 100% of existing command functionality is preserved
- [X] T032 Review plan.md post-implementation validation checklist and mark all items complete

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **User Story 1 (Phase 2)**: Depends on Setup completion - BLOCKS all other stories
- **User Story 2 (Phase 3)**: Depends on User Story 1 completion (need renamed command before updating docs)
- **User Story 3 (Phase 4)**: Can start after User Story 1 (independent of US2)
- **Polish (Phase 5)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Must complete first - performs actual rename operation
- **User Story 2 (P2)**: Depends on US1 (need renamed command to update references)
- **User Story 3 (P3)**: Can run in parallel with US2 after US1 completes

### Within Each User Story

**User Story 1 (Command Rename)**:
- T005 must complete before T006-T010
- T006-T007 can run in parallel (different files)
- T008-T010 must run sequentially (validation)

**User Story 2 (Documentation Update)**:
- T011-T017 can ALL run in parallel (different files, no dependencies)
- T018-T019 must run after T011-T017 (validation)

**User Story 3 (Convention Documentation)**:
- T020-T023 must run sequentially (same file edits)

### Parallel Opportunities

#### Within User Story 1:
```bash
# After T005 completes, these can run in parallel:
Task T006: Update src/commands/npc.ts
Task T007: Update tests/integration/npcCommand.test.ts
```

#### Within User Story 2:
```bash
# All these can run in parallel (different files):
Task T011: Update specs/003-npc-slash-command/spec.md
Task T012: Update specs/003-npc-slash-command/plan.md
Task T013: Update specs/003-npc-slash-command/quickstart.md
Task T014: Update specs/003-npc-slash-command/tasks.md
Task T015: Update specs/003-npc-slash-command/research.md
Task T016: Update specs/003-npc-slash-command/data-model.md
Task T017: Update specs/003-npc-slash-command/contracts/npc-command-interface.md
```

#### Within Polish Phase:
```bash
# These validation checks can run in parallel:
Task T024: Run npm test
Task T025: Run npm run type-check
```

---

## Parallel Example: User Story 2

```bash
# Launch all documentation updates together:
Task: "Update command references in specs/003-npc-slash-command/spec.md"
Task: "Update command references in specs/003-npc-slash-command/plan.md"
Task: "Update command references in specs/003-npc-slash-command/quickstart.md"
Task: "Update command references in specs/003-npc-slash-command/tasks.md"
Task: "Update command references in specs/003-npc-slash-command/research.md"
Task: "Update command references in specs/003-npc-slash-command/data-model.md"
Task: "Update command references in specs/003-npc-slash-command/contracts/npc-command-interface.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (verify current state)
2. Complete Phase 2: User Story 1 (rename command and update core references)
3. **STOP and VALIDATE**: Test that /dnd-npc works and /npc does not
4. Verify tests pass
5. Command is now functional with new name - this is the MVP!

### Incremental Delivery

1. Complete Setup → Foundation verified
2. Complete User Story 1 → Test command works → MVP delivered! (Command renamed and functional)
3. Complete User Story 2 → Test documentation updated → Documentation consistent!
4. Complete User Story 3 → Test convention documented → Future-proofed!
5. Each story adds value without breaking previous work

### Single Developer Strategy

Follow priority order:
1. Phase 1: Setup (T001-T004)
2. Phase 2: User Story 1 (T005-T010) - MVP checkpoint
3. Phase 3: User Story 2 (T011-T019)
4. Phase 4: User Story 3 (T020-T023)
5. Phase 5: Polish (T024-T032)

### Parallel Opportunities

- After T005 (rename): T006-T007 can run in parallel
- User Story 2: T011-T017 can ALL run in parallel (7 files)
- Polish: T024-T025 can run in parallel

---

## File Reference Summary

### Files Modified in User Story 1:
1. `.claude/commands/npc.md` → `.claude/commands/dnd-npc.md` (rename)
2. `src/commands/npc.ts` (update references)
3. `tests/integration/npcCommand.test.ts` (update references)

### Files Modified in User Story 2:
1. `specs/003-npc-slash-command/spec.md`
2. `specs/003-npc-slash-command/plan.md`
3. `specs/003-npc-slash-command/quickstart.md`
4. `specs/003-npc-slash-command/tasks.md`
5. `specs/003-npc-slash-command/research.md`
6. `specs/003-npc-slash-command/data-model.md`
7. `specs/003-npc-slash-command/contracts/npc-command-interface.md`

### Files Modified in User Story 3:
1. `README.md` (add naming convention section)
2. `CLAUDE.md` (add naming convention note)

**Total**: 12 files modified (1 renamed + 11 updated)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- User Story 1 is the MVP - command functional with new name
- User Story 2 ensures documentation consistency
- User Story 3 prevents future regression by documenting the pattern
- No tests needed - this is a rename operation validated by test suite
- Verify tests pass after each story (npm test)
- Breaking change: Users must update from /npc to /dnd-npc
- Clear commit messages explaining the breaking change are essential
