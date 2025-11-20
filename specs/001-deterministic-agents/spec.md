# Feature Specification: Deterministic Content Agents

**Feature Branch**: `001-deterministic-agents`
**Created**: 2025-11-19
**Status**: Draft
**Input**: User description: "Design a research agent and a content flavor agent who adhere to all of our project rules but ensure the information they use is deterministic at all times and has favorable flavor for readers in the tone in the setting document."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Research D&D Content from 5e.tools (Priority: P1)

A content creator needs to research vampire lore and mechanics from authoritative D&D 5E sources to create a custom vampire lord stat block. They invoke the research agent, which fetches canonical vampire data from 5e.tools, caches it locally in the project repository, and produces a structured research document with citations. This cached data becomes the single source of truth for all subsequent content generation, ensuring repeatability and mechanical accuracy.

**Why this priority**: This is the foundation for all content creation. Without deterministic research that caches source data locally, all downstream agents would produce inconsistent, unreliable content. This is the MVP that enables the entire content pipeline.

**Independent Test**: Can be fully tested by running `/dnd.research vampire` and verifying that (1) data is fetched from 5e.tools, (2) data is cached to `/sources/5etools/monsters/vampire.json` with metadata, (3) research.md contains citations to local cache paths, and (4) re-running the command without network access produces identical output.

**Acceptance Scenarios**:

1. **Given** no local cache exists for "vampire", **When** user runs `/dnd.research vampire`, **Then** agent fetches vampire data from 5e.tools, saves to `/sources/5etools/monsters/vampire.json`, creates metadata file, and outputs `research.md` with citation `Source: /sources/5etools/monsters/vampire.json`
2. **Given** local cache exists for "vampire", **When** user runs `/dnd.research vampire`, **Then** agent reads from local cache without network access and outputs identical `research.md`
3. **Given** user provides invalid topic, **When** user runs `/dnd.research nonexistent-monster`, **Then** agent reports "No data found for 'nonexistent-monster' in 5e.tools" and does not create cache or research files
4. **Given** network is unavailable and no cache exists, **When** user runs `/dnd.research vampire`, **Then** agent reports "Cannot fetch data: network unavailable and no local cache found"

---

### User Story 2 - Apply Setting-Appropriate Tone to Generated Content (Priority: P2)

A content creator has generated a vampire lord stat block from cached research data. The raw stat block contains mechanical details but lacks narrative flavor that matches the campaign setting's tone. They invoke the content flavor agent, which reads a setting document defining tone guidelines (e.g., gothic horror vs. high fantasy vs. comedic), applies appropriate descriptive language to the stat block, and ensures all flavor text aligns with the setting's voice while preserving mechanical accuracy.

**Why this priority**: This transforms mechanically accurate but sterile stat blocks into engaging content that matches the campaign's narrative identity. It's secondary to research (P1) because flavor can only be applied after mechanics are established, but it's essential for usable, immersive content.

**Independent Test**: Can be fully tested by providing a setting document (e.g., `setting-gothic-horror.md`) and a mechanically complete stat block (e.g., `vampire-lord-base.md`), running `/dnd.flavor vampire-lord-base.md --setting setting-gothic-horror.md`, and verifying that (1) all mechanics remain unchanged, (2) flavor text is added to appearance, lair, and behavior sections, (3) tone matches setting guidelines (dark, ominous language for gothic horror).

**Acceptance Scenarios**:

1. **Given** a mechanically complete stat block and a gothic horror setting document, **When** user runs `/dnd.flavor vampire-lord-base.md --setting gothic-horror.md`, **Then** agent adds flavor text using dark, ominous language ("its eyes burn with unholy hunger" not "its eyes glow red"), preserves all stat values, and cites setting document
2. **Given** a mechanically complete stat block and a comedic fantasy setting document, **When** user runs `/dnd.flavor vampire-lord-base.md --setting comedic-fantasy.md`, **Then** agent adds flavor text using humorous, whimsical language, preserves all stat values, and cites setting document
3. **Given** a stat block with validation errors (wrong CR calculation), **When** user runs `/dnd.flavor vampire-lord-broken.md`, **Then** agent refuses to add flavor and reports "Cannot apply flavor: stat block has mechanical errors. Run validation first."
4. **Given** no setting document is provided, **When** user runs `/dnd.flavor vampire-lord-base.md`, **Then** agent uses neutral, Player's Handbook-style tone as default

---

### User Story 3 - Deterministic Re-Execution Produces Identical Output (Priority: P3)

A content creator has created a vampire lord stat block using the research and flavor agents. Two weeks later, they need to regenerate the same content (perhaps after a template update or to fix a typo). They re-run the exact same agent commands with the same inputs, and the agents produce byte-for-byte identical output because they use cached local data, not live web fetches or AI memory.

**Why this priority**: Determinism is a quality attribute that enables debugging, collaboration, and version control. It's critical for the project's long-term maintainability but doesn't deliver immediate user value like P1 (research) or P2 (flavor). Users won't notice determinism until it's absent and regeneration produces different results.

**Independent Test**: Can be fully tested by running a complete content generation workflow (`/dnd.research vampire` → `/dnd.monster vampire-lord` → `/dnd.flavor vampire-lord.md`), saving outputs, deleting outputs, re-running identical commands, and verifying byte-for-byte identical results via file hash comparison.

**Acceptance Scenarios**:

1. **Given** cached research data and a setting document, **When** user runs `/dnd.research vampire` → `/dnd.monster vampire-lord` → `/dnd.flavor vampire-lord.md --setting gothic-horror.md` twice, **Then** second execution produces files with identical SHA256 hashes
2. **Given** cached data has been modified externally, **When** user runs content generation, **Then** agent detects hash mismatch in `.meta.json` and warns "Cache modified since fetch. Re-fetch recommended."
3. **Given** AI model changes between executions, **When** user runs deterministic agents with identical inputs, **Then** outputs remain identical because agents use only cached data and rule-based transformations, not model inference
4. **Given** parallel execution of two agents, **When** agents operate on separate data (different monsters), **Then** no write conflicts occur and both complete successfully

---

### Edge Cases

- What happens when 5e.tools structure changes and cached JSON schema becomes incompatible?
  - Agent detects schema version mismatch via metadata and warns user to re-fetch
- How does system handle partial cache corruption (file exists but is malformed JSON)?
  - Agent validates JSON on read, reports corruption, deletes corrupt cache, and offers to re-fetch
- What if setting document tone guidelines conflict with D&D 5E content policy (e.g., excessive gore)?
  - Flavor agent includes content policy validation and refuses generation with actionable error message
- How do agents handle concurrent cache writes (two users researching same monster)?
  - File locking prevents simultaneous writes; second operation waits for first to complete
- What happens when research finds multiple variants (vampire, vampire spawn, vampire spellcaster)?
  - Agent presents disambiguation menu and caches all variants to separate files with clarifying suffixes

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Research agent MUST fetch D&D 5E content exclusively from 5e.tools when cache does not exist
- **FR-001a**: Research agent MUST use Playwright for all web access to 5e.tools to ensure consistent, deterministic page interaction and data extraction
- **FR-002**: Research agent MUST save fetched content to `/sources/5etools/` with structured organization (monsters/, spells/, items/, etc.)
- **FR-003**: Research agent MUST create companion `.meta.json` file for each cached resource containing source URL, fetch timestamp, content hash, and fetching agent identifier
- **FR-004**: Research agent MUST read from local cache when available and MUST NOT re-fetch from web unless explicitly commanded
- **FR-005**: Research agent MUST validate JSON structure of cached files and detect corruption
- **FR-006**: Research agent MUST output `research.md` with citations formatted as `Source: /sources/5etools/<category>/<name>.json`
- **FR-007**: Content flavor agent MUST read setting document defining tone guidelines before applying flavor
- **FR-008**: Content flavor agent MUST preserve all mechanical values (AC, HP, ability scores, damage, etc.) when adding flavor text
- **FR-009**: Content flavor agent MUST apply tone-appropriate language based on setting document specifications
- **FR-010**: Content flavor agent MUST refuse to add flavor if stat block contains validation errors
- **FR-011**: Content flavor agent MUST cite setting document in generated content
- **FR-012**: Both agents MUST produce deterministic output (identical inputs → identical outputs) regardless of execution timing, network state, or AI model version
- **FR-013**: Both agents MUST validate that all file references in their outputs resolve to actual project files
- **FR-014**: Both agents MUST log all file reads and writes for reproducibility auditing
- **FR-015**: Both agents MUST detect and report cache integrity issues (hash mismatches, schema changes, corruption)
- **FR-016**: Both agents MUST implement file locking to prevent concurrent write conflicts
- **FR-017**: Both agents MUST validate inputs against constitution principles before execution

### Key Entities

- **Cached Source Data**: JSON files in `/sources/5etools/` representing D&D 5E content fetched from 5e.tools. Attributes: category (monster/spell/item), name, source URL, fetch timestamp, content hash, structured D&D data (stat blocks, descriptions, mechanics).

- **Source Metadata**: `.meta.json` files accompanying each cached source. Attributes: source URL, fetch timestamp, content SHA256 hash, fetching agent/command identifier, schema version.

- **Research Document**: `research.md` file output by research agent. Attributes: topic, source citations (all referencing local cache paths), extracted mechanics, lore summaries, variant notes.

- **Setting Document**: Markdown file defining campaign setting tone guidelines. Attributes: setting name, tone descriptors (gothic/comedic/heroic/etc.), language examples, content policy constraints, audience rating.

- **Flavored Content**: D&D content (stat blocks, locations, items) with narrative flavor text applied. Attributes: mechanical data (unchanged from source), flavor text (appearance, behavior, lair descriptions), setting citation, tone compliance markers.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Research agent generates identical output when run twice with same inputs, verified by SHA256 hash comparison
- **SC-002**: Content flavor agent preserves 100% of mechanical values (verified by pre/post stat comparison)
- **SC-003**: All generated content includes citations that resolve to actual files in project (verified by pre-commit hook)
- **SC-004**: Research agent successfully caches and retrieves at least 95% of common D&D entities (monsters, spells, items) from 5e.tools
- **SC-005**: Content flavor agent applies setting-appropriate tone in 100% of cases as measured by manual review against setting guidelines
- **SC-006**: Agents detect and report cache corruption or integrity issues with 100% accuracy
- **SC-007**: Deterministic re-execution succeeds even when network is unavailable (agents use only local cache)
- **SC-008**: Parallel agent execution (up to 3 concurrent) completes without write conflicts or data corruption
- **SC-009**: Generated content passes all pre-commit validation hooks (citation resolution, mechanical correctness, template conformance)

## Assumptions

- **Assumption 1**: 5e.tools content can be accessed and extracted via Playwright browser automation, with stable page structure and data format suitable for deterministic extraction
- **Assumption 2**: Setting documents will be created manually by users or via separate authoring workflow (not in scope for these agents)
- **Assumption 3**: Project operates in Windows environment with PowerShell and Playwright available for scripting, hooks, and web automation
- **Assumption 4**: Users have network access during initial research but may work offline for content generation
- **Assumption 5**: "Favorable flavor for readers" means tone-appropriate language that matches setting document guidelines, not subjective "good writing" (quality is setting-dependent)
- **Assumption 6**: Default tone (when no setting document provided) is neutral Player's Handbook style
- **Assumption 7**: Maximum 3 concurrent agent executions is sufficient for typical workflows (research multiple entities in parallel)
- **Assumption 8**: Content policy validation is scope-limited to objectionable content flagging, not comprehensive editorial review
