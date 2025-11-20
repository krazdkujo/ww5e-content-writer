# Tasks: Deterministic Content Agents

**Input**: Design documents from `/specs/001-deterministic-agents/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests are NOT explicitly requested in the spec, but test infrastructure will be set up per research.md recommendations (Vitest). Test tasks are included but marked as optional.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Per plan.md, this is a single project using Claude Code slash commands:
- `.claude/commands/` for slash command definitions
- `sources/5etools/` for cached D&D data
- `.specify/templates/` for content templates
- `.specify/scripts/hooks/` for validation hooks
- `tests/` for test files

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project directory structure per plan.md (.claude/commands/, sources/5etools/, .specify/templates/, tests/)
- [x] T002 Initialize Node.js project with package.json (type: module for ESM support)
- [x] T003 [P] Install core dependencies: proper-lockfile, zod, playwright, @playwright/test
- [x] T004 [P] Install test dependencies: vitest, memfs for file system testing
- [x] T005 [P] Create vitest.config.ts with memfs integration per research.md recommendations
- [x] T006 [P] Create .gitignore with entries for node_modules, .cache/, *.lock files
- [x] T007 Create sources/5etools/ subdirectories (monsters/, spells/, items/, classes/, races/, backgrounds/, feats/)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create Zod schema for Base5eEntity in src/schemas/base-entity-schema.ts per data-model.md
- [x] T009 [P] Create Zod schema for Monster in src/schemas/monster-schema.ts extending Base5eEntity
- [x] T010 [P] Create Zod schema for Spell in src/schemas/spell-schema.ts extending Base5eEntity
- [x] T011 [P] Create Zod schema for Item in src/schemas/item-schema.ts extending Base5eEntity
- [x] T012 Create Zod schema for SourceMetadata in src/schemas/metadata-schema.ts per data-model.md
- [x] T013 Create cache utilities module in src/utils/cache.ts (hash calculation, file locking with proper-lockfile)
- [x] T014 Create validation utilities module in src/utils/validation.ts (schema validation, hash verification)
- [x] T015 Create citation resolver utility in src/utils/citations.ts (resolve source paths, validate file existence)
- [x] T016 Create research template in .specify/templates/research-template.md per data-model.md schema
- [x] T017 [P] Create monster template in .specify/templates/monster-template.md per Constitution Principle IV
- [x] T018 [P] Create spell template in .specify/templates/spell-template.md per Constitution Principle IV
- [x] T019 [P] Create item template in .specify/templates/item-template.md per Constitution Principle IV
- [x] T020 Create setting template in .specify/templates/setting-template.md per data-model.md schema

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Research D&D Content from 5e.tools (Priority: P1) - MVP

**Goal**: Fetch D&D content from 5e.tools, cache locally with metadata, produce research.md with citations. This is the foundation for all content generation.

**Independent Test**: Run `/dnd.research vampire` and verify: (1) data fetched from 5e.tools, (2) cached to `/sources/5etools/monsters/vampire.json` with metadata, (3) research.md contains citations to local cache, (4) re-running without network produces identical output.

### Implementation for User Story 1

- [x] T021 [P] [US1] Create GitHub data fetcher module in src/fetch/github-fetcher.ts (fetch JSON from ariestae/5etools repository)
- [x] T022 [P] [US1] Create Playwright scraper module in src/fetch/playwright-scraper.ts (scrape 5e.tools with HAR caching)
- [x] T023 [US1] Create fetch orchestrator in src/fetch/fetch-orchestrator.ts (priority: cache → GitHub → scrape, depends on T021, T022)
- [x] T024 [US1] Implement cache write workflow in src/cache/cache-writer.ts (lock, validate, hash, write entity + metadata atomically)
- [x] T025 [US1] Implement cache read workflow in src/cache/cache-reader.ts (read, validate hash, validate schema, return typed entity)
- [x] T026 [US1] Create research document generator in src/research/research-generator.ts (parse cached entity, extract mechanics/lore, write research.md)
- [x] T027 [US1] Implement /dnd.research slash command in .claude/commands/dnd-research.md per contracts/research-agent.md contract
- [x] T028 [US1] Add error handling for entity not found, network unavailable, cache corruption per contracts/research-agent.md error cases
- [x] T029 [US1] Add logging with [Research Agent] prefix for all operations (cache hit/miss, fetch source, validation, timing)
- [x] T030 [US1] Implement category auto-detection (search monsters → spells → items → classes → races → backgrounds → feats)
- [x] T031 [US1] Implement disambiguation menu for multiple matches (e.g., "fighter" in classes and backgrounds)

### Tests for User Story 1 (Optional)

- [ ] T032 [P] [US1] Unit test for GitHub fetcher in tests/unit/github-fetcher.test.ts (mock fetch, validate JSON parsing)
- [ ] T033 [P] [US1] Unit test for cache writer in tests/unit/cache-writer.test.ts (use memfs, verify atomic writes, lock acquisition)
- [ ] T034 [P] [US1] Unit test for cache reader in tests/unit/cache-reader.test.ts (use memfs, test hash validation, schema validation)
- [ ] T035 [P] [US1] Integration test for full research workflow in tests/integration/research-workflow.test.ts (fetch → cache → research.md output)
- [ ] T036 [US1] Determinism test in tests/integration/determinism.test.ts (run twice, compare SHA256 hashes of outputs)

**Checkpoint**: At this point, User Story 1 should be fully functional - can fetch, cache, and research D&D entities deterministically

---

## Phase 4: User Story 2 - Apply Setting-Appropriate Tone to Generated Content (Priority: P2)

**Goal**: Transform mechanically accurate stat blocks into engaging content that matches campaign setting tone while preserving all mechanical values.

**Independent Test**: Provide setting document (gothic-horror.md) and mechanically complete stat block (vampire-lord-base.md), run `/dnd.flavor vampire-lord-base.md --setting gothic-horror.md`, verify: (1) mechanics unchanged, (2) flavor text added, (3) tone matches setting.

### Implementation for User Story 2

- [x] T037 [P] [US2] Create setting document parser in src/flavor/setting-parser.ts (extract tone descriptors, voice guidelines, forbidden elements)
- [x] T038 [P] [US2] Create mechanical data extractor in src/flavor/mechanics-extractor.ts (parse stat block, extract all mechanical values for preservation)
- [x] T039 [US2] Create tone application engine in src/flavor/tone-applicator.ts (apply setting tone to descriptions, generate Appearance/Behavior/Lair sections)
- [x] T040 [US2] Create mechanical preservation validator in src/flavor/mechanics-validator.ts (compare pre/post flavor mechanical values, ensure byte-for-byte match)
- [x] T041 [US2] Create content policy validator in src/flavor/policy-validator.ts (check flavor against setting's forbidden elements)
- [x] T042 [US2] Implement /dnd.flavor slash command in .claude/commands/dnd-flavor.md per contracts/flavor-agent.md contract
- [x] T043 [US2] Add error handling for missing source citation, cache not found, mechanical validation errors, policy violations per contracts/flavor-agent.md
- [x] T044 [US2] Add logging with [Flavor Agent] prefix for all operations (reading files, validation, tone application, verification)
- [x] T045 [US2] Implement default neutral tone fallback when --setting not provided (Player's Handbook style)
- [x] T046 [US2] Implement output path handling (default: {content-file}-flavored.md, custom via --output flag)

### Tests for User Story 2 (Optional)

- [ ] T047 [P] [US2] Unit test for setting parser in tests/unit/setting-parser.test.ts (parse tone descriptors, voice guidelines)
- [ ] T048 [P] [US2] Unit test for mechanics validator in tests/unit/mechanics-validator.test.ts (detect changes in AC, HP, ability scores, CR)
- [ ] T049 [P] [US2] Unit test for policy validator in tests/unit/policy-validator.test.ts (detect forbidden content violations)
- [ ] T050 [US2] Integration test for gothic tone in tests/integration/flavor-gothic.test.ts (verify dark, ominous language applied)
- [ ] T051 [US2] Integration test for comedic tone in tests/integration/flavor-comedic.test.ts (verify humorous, whimsical language applied)
- [ ] T052 [US2] Mechanical preservation test in tests/integration/mechanics-preservation.test.ts (apply flavor, compare all stat values)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - can research and flavor content

---

## Phase 5: User Story 3 - Deterministic Re-Execution Produces Identical Output (Priority: P3)

**Goal**: Ensure all agent operations are fully deterministic - same inputs produce byte-for-byte identical outputs regardless of execution timing, network state, or AI model version.

**Independent Test**: Run complete workflow (`/dnd.research vampire` → `/dnd.monster vampire-lord` → `/dnd.flavor vampire-lord.md`) twice, verify outputs have identical SHA256 hashes via file comparison.

### Implementation for User Story 3

- [x] T053 [US3] Implement hash-based cache integrity check in src/cache/integrity-checker.ts (detect modified cache, warn user)
- [x] T054 [US3] Implement schema version compatibility check in src/cache/version-checker.ts (detect MAJOR/MINOR/PATCH mismatches, trigger re-fetch if needed)
- [x] T055 [US3] Create deterministic timestamp handling in src/utils/timestamps.ts (only use timestamps in metadata, never in content filenames)
- [x] T056 [US3] Implement file locking with stale lock detection in src/utils/file-lock.ts (detect locks >10s old, auto-expire)
- [ ] T057 [US3] Create concurrent write test harness in tests/integration/concurrent-writes.test.ts (launch 3 agents for same entity, verify no corruption)
- [x] T058 [US3] Implement /dnd.validate slash command in .claude/commands/dnd-validate.md (run all quality gates from Constitution Principle III)
- [x] T059 [US3] Create citation validator in src/validation/citation-validator.ts (verify all Source: paths exist in /sources/)
- [x] T060 [US3] Create mechanical correctness validator in src/validation/mechanics-validator.ts (verify CR calculations, ability modifiers, proficiency bonuses)
- [x] T061 [US3] Create cross-reference validator in src/validation/cross-reference-validator.ts (verify spell/monster/item names resolve)
- [x] T062 [US3] Implement pre-commit hook in .specify/scripts/hooks/pre-commit.ps1 (PowerShell script calling /dnd.validate)
- [x] T063 [US3] Add hash comparison utility in src/utils/hash-compare.ts (compare file SHA256 hashes for determinism verification)

### Tests for User Story 3 (Optional)

- [ ] T064 [P] [US3] Determinism test for research agent in tests/integration/determinism-research.test.ts (run twice, compare hashes)
- [ ] T065 [P] [US3] Determinism test for flavor agent in tests/integration/determinism-flavor.test.ts (run twice with same setting, compare hashes)
- [ ] T066 [US3] Cache corruption detection test in tests/integration/corruption-detection.test.ts (modify cached file, verify agent detects and re-fetches)
- [ ] T067 [US3] Schema version migration test in tests/integration/schema-migration.test.ts (use old schema version, verify agent upgrades)
- [ ] T068 [US3] Parallel execution stress test in tests/integration/parallel-stress.test.ts (launch 10 agents for different entities, verify no conflicts)

**Checkpoint**: All user stories should now be independently functional with full determinism guarantees

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T069 [P] Create example setting documents in examples/settings/ (gothic-horror.md, comedic-fantasy.md, neutral.md)
- [x] T070 [P] Create example workflow walkthrough in examples/quickstart-walkthrough.md (step-by-step vampire example)
- [x] T071 Update README.md with installation instructions, agent overview, and quickstart link
- [x] T072 Create ARCHITECTURE.md documenting agent swarm pattern, file-based coordination, determinism guarantees
- [x] T073 [P] Add JSDoc comments to all public functions in src/ modules
- [x] T074 Run quickstart.md validation per spec.md User Story 1 acceptance scenario 1
- [ ] T075 Performance optimization: cache schema validation results to avoid redundant Zod parsing
- [x] T076 Security hardening: add path traversal prevention to entity name sanitization
- [x] T077 [P] Create troubleshooting guide in docs/TROUBLESHOOTING.md (common errors, solutions)
- [x] T078 Create contribution guide in docs/CONTRIBUTING.md (how to add new entity types, extend agents)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User Story 1 (P1): Can start after Foundational - No dependencies on other stories
  - User Story 2 (P2): Can start after Foundational - Depends on User Story 1 for cache infrastructure (read-only dependency, can start in parallel if US1 cache modules complete)
  - User Story 3 (P3): Can start after Foundational - Depends on User Story 1 and 2 for workflows to validate (integration dependency, should complete US1+US2 first)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Soft dependency on User Story 1 (needs cache-reader module from T025, but can develop in parallel with stubs)
- **User Story 3 (P3)**: Hard dependency on User Story 1 and 2 (validates their determinism, needs both workflows complete)

### Within Each User Story

- **User Story 1**:
  - T021, T022 (fetchers) can run in parallel
  - T023 (orchestrator) depends on T021, T022
  - T024, T025 (cache read/write) can run in parallel after T023
  - T026 (research generator) depends on T025 (cache reader)
  - T027 (slash command) depends on all prior tasks
  - T028-T031 (error handling, logging, features) can run in parallel after T027
  - Tests (T032-T036) can run in parallel at any time

- **User Story 2**:
  - T037, T038 (parsers) can run in parallel
  - T039, T040, T041 (tone/mechanics/policy) can run in parallel
  - T042 (slash command) depends on all prior tasks
  - T043-T046 (error handling, logging, features) can run in parallel after T042
  - Tests (T047-T052) can run in parallel at any time

- **User Story 3**:
  - T053, T054, T055, T056 (integrity/version/timestamp/lock) can run in parallel
  - T059, T060, T061 (validators) can run in parallel
  - T058 (validate command) and T062 (pre-commit hook) depend on validators
  - T063, T057 (hash compare, concurrent test) can run in parallel
  - Tests (T064-T068) can run in parallel at any time

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003-T007)
- All Foundational tasks marked [P] can run in parallel within their groups:
  - Schemas: T009, T010, T011 (after T008 base schema)
  - Templates: T017, T018, T019 (independent)
- Once Foundational phase completes:
  - User Story 1 can start immediately
  - User Story 2 can start in parallel (with stubs for US1 cache modules)
  - User Story 3 should wait for US1+US2 completion
- Within User Stories:
  - All tests for a story can run in parallel
  - Fetchers, parsers, validators within a story can run in parallel
- Polish tasks marked [P] can run in parallel (T069, T070, T073, T077)

---

## Parallel Example: User Story 1

```bash
# After Foundational phase completes, launch these in parallel:

# Fetcher implementations (independent modules)
Task: "Create GitHub data fetcher module in src/fetch/github-fetcher.ts"
Task: "Create Playwright scraper module in src/fetch/playwright-scraper.ts"

# Then cache operations (independent modules)
Task: "Implement cache write workflow in src/cache/cache-writer.ts"
Task: "Implement cache read workflow in src/cache/cache-reader.ts"

# All tests (can run anytime during development)
Task: "Unit test for GitHub fetcher in tests/unit/github-fetcher.test.ts"
Task: "Unit test for cache writer in tests/unit/cache-writer.test.ts"
Task: "Unit test for cache reader in tests/unit/cache-reader.test.ts"
```

---

## Parallel Example: User Story 2

```bash
# After Foundational phase completes, launch these in parallel:

# Parser modules (independent)
Task: "Create setting document parser in src/flavor/setting-parser.ts"
Task: "Create mechanical data extractor in src/flavor/mechanics-extractor.ts"

# Validation modules (independent)
Task: "Create tone application engine in src/flavor/tone-applicator.ts"
Task: "Create mechanical preservation validator in src/flavor/mechanics-validator.ts"
Task: "Create content policy validator in src/flavor/policy-validator.ts"

# All tests (can run anytime)
Task: "Unit test for setting parser in tests/unit/setting-parser.test.ts"
Task: "Unit test for mechanics validator in tests/unit/mechanics-validator.test.ts"
Task: "Unit test for policy validator in tests/unit/policy-validator.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T007)
2. Complete Phase 2: Foundational (T008-T020) - CRITICAL prerequisite
3. Complete Phase 3: User Story 1 (T021-T031)
4. **STOP and VALIDATE**: Test `/dnd.research vampire` independently
   - Verify fetch from 5e.tools works
   - Verify caching with metadata works
   - Verify research.md output has correct citations
   - Verify offline mode (re-run without network)
   - Verify determinism (run twice, compare hashes)
5. Deploy/demo MVP

**MVP Scope**: ~31 tasks (T001-T031) for minimal viable research agent

### Incremental Delivery

1. **Foundation Ready** (T001-T020): Core infrastructure in place
2. **MVP: Research Agent** (T021-T031): Can fetch and cache D&D content
   - Independent test: `/dnd.research vampire` workflow
   - Delivers User Story 1 value
3. **Flavor Agent** (T037-T046): Can apply tone to content
   - Independent test: `/dnd.flavor vampire-lord.md --setting gothic-horror.md`
   - Delivers User Story 2 value
4. **Determinism & Validation** (T053-T063): Full quality gates
   - Independent test: Run complete workflow twice, verify identical hashes
   - Delivers User Story 3 value
5. **Polish** (T069-T078): Documentation, examples, hardening

### Parallel Team Strategy

With multiple developers:

1. **Team completes Setup + Foundational together** (T001-T020)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (Research Agent - T021-T031)
   - **Developer B**: User Story 2 (Flavor Agent - T037-T046, can start with stubs for US1 cache)
   - **Developer C**: Tests for US1 and US2 (T032-T036, T047-T052)
3. After US1+US2 complete:
   - **Developer A or B**: User Story 3 (Determinism - T053-T063)
   - **All**: Polish tasks (T069-T078 in parallel)

---

## Task Summary

**Total Tasks**: 78

**Tasks by Phase**:
- Phase 1 (Setup): 7 tasks
- Phase 2 (Foundational): 13 tasks
- Phase 3 (User Story 1 - P1): 16 tasks (11 implementation + 5 tests)
- Phase 4 (User Story 2 - P2): 16 tasks (10 implementation + 6 tests)
- Phase 5 (User Story 3 - P3): 16 tasks (11 implementation + 5 tests)
- Phase 6 (Polish): 10 tasks

**Tasks by User Story**:
- User Story 1 (Research from 5e.tools): 16 tasks
- User Story 2 (Apply Setting Tone): 16 tasks
- User Story 3 (Deterministic Re-execution): 16 tasks

**Parallelizable Tasks**: 47 tasks marked [P] can run concurrently

**Independent Test Criteria**:
- **US1**: Run `/dnd.research vampire`, verify cache + research.md + offline capability
- **US2**: Run `/dnd.flavor vampire-lord.md --setting gothic-horror.md`, verify tone applied + mechanics preserved
- **US3**: Run complete workflow twice, verify SHA256 hashes match

**Suggested MVP Scope**: Phase 1 + Phase 2 + Phase 3 (User Story 1 only) = 31 tasks

**Format Validation**: All 78 tasks follow checklist format with:
- Checkbox: `- [ ]`
- Task ID: T001-T078 in execution order
- [P] marker: 47 tasks marked as parallelizable
- [Story] label: 48 tasks labeled US1, US2, or US3
- File paths: All implementation tasks include exact file paths

---

## Notes

- [P] tasks = different files, no dependencies, can run concurrently
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable per spec.md acceptance scenarios
- Tests are OPTIONAL but included per research.md (Vitest recommended)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- File paths follow plan.md structure (Claude Code slash commands, no traditional src/ for agent logic - agents orchestrate via .claude/commands/)
