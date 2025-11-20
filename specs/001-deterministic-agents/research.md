# Phase 0 Research: Deterministic D&D Content Agents

Research findings for implementing deterministic D&D content agents within Claude Code.

---

## 1. Testing Framework Selection

**Decision**: Vitest

**Rationale**:

Vitest is the superior choice for this project due to:

1. **Native ESM Support**: Vitest was designed with ECMAScript Modules (ESM) as a first-class citizen, eliminating the CJS/ESM interop pitfalls that plague Jest. Since modern Node.js projects increasingly use ESM, this prevents configuration headaches and compatibility issues.

2. **Async File I/O Testing Excellence**: Vitest's official documentation explicitly recommends `memfs` for in-memory file system testing. This library is "unbeatable" for testing file operations and saves significant time in test execution. For the WW5E project's heavy file-based caching needs, this is crucial.

3. **Playwright Integration**: Vitest 4.0 (released October 2025) graduated Browser Mode from experimental status and added first-class Playwright trace support. This allows consolidating unit tests and Playwright-based data extraction tests in a single test runner, simplifying CI/CD.

4. **Performance**: Vitest leverages Vite's esbuild/Rollup bundler for 4x faster cold runs and 30% lower memory usage compared to Jest. The hot module replacement capability dramatically speeds up development iteration.

5. **Zero Configuration**: Vitest requires minimal setup for TypeScript and ESM, working out-of-the-box with modern codebases.

**Alternatives Considered**:

- **Jest**: Rejected due to poor ESM support requiring experimental flags and complex configuration. Jest's file I/O mocking is less elegant, and its architecture creates friction with modern JavaScript. While Jest is battle-tested and has wider adoption, its limitations with ESM and slower performance make it unsuitable for this project's needs.

- **Playwright Test alone**: Rejected as it lacks unit testing capabilities. While excellent for E2E testing and data extraction, it cannot replace a full-featured test framework for slash command logic validation.

**Implementation Notes**:

- Use `memfs` with `vol.fromJSON` to mock file system structures for testing cache operations
- Mock both `'node:fs'` and `'node:fs/promises'` for comprehensive async file operation testing
- Leverage Vitest's Browser Mode with Playwright provider for integrated E2E testing
- Configure `vitest.config.ts` to recognize `.claude/commands/` directory for slash command tests
- Use `beforeEach(() => vol.reset())` pattern to ensure clean file system state between tests
- No special Windows configuration needed - Vitest handles cross-platform concerns transparently

**References**:
- Vitest Documentation: https://vitest.dev/
- memfs Integration Guide: https://vitest.dev/guide/mocking/file-system
- Vitest 4.0 Release Notes: https://github.com/vitest-dev/vitest/releases
- Browser Mode + Playwright: https://vitest.dev/guide/browser

---

## 2. Playwright for 5e.tools Data Extraction

**Decision**: Use Playwright with HAR-based caching and GitHub mirror fallback

**Rationale**:

Playwright is ideal for extracting D&D data from 5e.tools because:

1. **SPA Handling**: 5e.tools is a JavaScript-heavy single-page application. Playwright's ability to wait for dynamic content rendering (`waitForSelector`, `waitForLoadState('networkidle')`) ensures complete data extraction.

2. **HAR File Caching**: Playwright's `page.routeFromHAR()` method enables deterministic extraction by recording HTTP responses during initial fetch, then replaying them offline. This satisfies the "same query → same output" requirement and eliminates repeated network requests.

3. **GitHub Data Mirror**: Research revealed that 5e.tools data is available in GitHub repositories (TheGiddyLimit/homebrew, ariestae/5etools). This provides a fallback strategy: fetch directly from GitHub JSON files instead of scraping the website, which is faster and more reliable.

4. **Robust Waiting Strategies**: Playwright's multiple wait mechanisms (selector-based, network-based, state-based) handle the asynchronous nature of 5e.tools content loading effectively.

5. **Request Interception**: Playwright can intercept and cache API responses, building a deterministic offline dataset.

**Alternatives Considered**:

- **Direct API Usage (dnd5eapi.co, Open5e)**: These APIs only contain SRD content (System Reference Document), which excludes most published D&D material. 5e.tools has comprehensive data including non-SRD content, making it the superior source despite scraping complexity.

- **Cheerio/JSDOM**: Rejected because static HTML parsers cannot handle 5e.tools' dynamic JavaScript content loading. These tools would miss data that loads asynchronously.

- **Puppeteer**: Rejected in favor of Playwright due to better API design, superior cross-browser support, and built-in waiting mechanisms that make scraping more reliable.

**Implementation Notes**:

- **Primary Strategy**: Fetch JSON directly from GitHub mirrors (e.g., `https://github.com/ariestae/5etools/blob/master/data/spells/spells-phb.json`)
  - Pros: Fast, deterministic, no scraping complexity, structured JSON
  - Cons: May not have latest updates immediately

- **Secondary Strategy**: Playwright with HAR caching for web scraping
  - Use `page.routeFromHAR('5etools-cache.har', { update: true })` on first run
  - Subsequent runs use cached responses offline
  - Store HAR files in `.cache/5etools/` directory

- **Best Practices**:
  - Always check robots.txt compliance
  - Implement rate limiting (minimum 1-second delay between requests)
  - Use headless mode for efficiency
  - Block unnecessary resources (images, CSS) with `page.route()` to speed extraction
  - Disable Service Workers: `serviceWorkers: 'block'` when using route interception
  - Use semantic locators (`page.getByRole`, `page.getByText`) for reliable element selection

- **Deterministic Extraction Pattern**:
  ```javascript
  // Priority 1: Check local cache
  // Priority 2: Fetch from GitHub JSON
  // Priority 3: Scrape with Playwright + HAR cache
  ```

- **Windows Considerations**: HAR files work identically on Windows. No platform-specific adjustments needed.

**References**:
- Playwright Network Guide: https://playwright.dev/docs/network
- HAR Documentation: https://playwright.dev/docs/api/class-browsercontext#browser-context-route-from-har
- 5e.tools GitHub Mirror: https://github.com/ariestae/5etools
- Homebrew Schema Reference: https://github.com/TheGiddyLimit/homebrew
- Playwright Scraping Best Practices: https://oxylabs.io/blog/playwright-web-scraping

---

## 3. Claude Code Agent SDK Slash Command Implementation

**Decision**: File-based agent coordination with Markdown slash commands and JSON data passing

**Rationale**:

The Claude Code Agent SDK provides a robust foundation for deterministic agent swarms:

1. **File-Based Architecture**: Slash commands are defined as Markdown files in `.claude/commands/`, enabling version control, collaboration, and deterministic execution. This aligns perfectly with the WW5E project's need for predictable, repeatable workflows.

2. **Agent Coordination**: The SDK supports subagents (`.claude/agents/`) and skills (`.claude/skills/`), allowing modular composition of specialized agents. For WW5E, this enables the research agent → flavor agent pipeline.

3. **Argument Passing**: Commands support `$ARGUMENTS` for bulk parameter capture and positional parameters (`$1`, `$2`, `$3`) for structured data passing. This facilitates passing entity names/IDs between agents.

4. **Tool Control**: Frontmatter configuration allows fine-grained control over available tools (`allowed-tools`, `disallowed-tools`), ensuring agents only access necessary capabilities.

5. **Programmatic Execution**: The `SlashCommand` tool enables commands to invoke other commands, supporting complex multi-step workflows where agents coordinate through sequential command execution.

**Alternatives Considered**:

- **Custom Node.js Scripts**: Rejected because they require manual integration with Claude Code, lack the SDK's built-in context management, and don't benefit from the platform's automatic resource handling.

- **Direct API Calls**: Rejected because the Claude Code Agent SDK provides superior context management, automatic compaction, and built-in monitoring compared to raw API usage.

- **Single Monolithic Agent**: Rejected in favor of specialized subagents because it causes context pollution and reduces parallelization opportunities. The SDK's architecture explicitly encourages using subagents for complex tasks.

**Implementation Notes**:

- **Command Structure**:
  ```
  .claude/commands/
    ww5e/
      fetch-monster.md      # Research agent
      add-flavor.md         # Flavor agent
      generate-content.md   # Orchestrator
  ```

- **Frontmatter Configuration**:
  ```yaml
  ---
  description: "Fetch monster data from cache or 5e.tools"
  allowed-tools: ["Read", "Write", "Bash"]
  argument-hint: "<monster-name>"
  ---
  ```

- **File-Based Data Passing**:
  - Research agent writes to `.cache/entities/{entity-type}/{entity-name}.json`
  - Flavor agent reads from cache, enhances data, writes to `output/{entity-name}.md`
  - Orchestrator coordinates via sequential SlashCommand invocations

- **Error Handling**:
  - Commands should validate prerequisites (e.g., check cache exists before reading)
  - Include fallback strategies in command instructions
  - Use explicit error states written to `.cache/errors/{command-name}.log`

- **Deterministic Execution**:
  - Commands must specify exact file paths (no glob patterns in critical paths)
  - Use timestamps in filenames only for logs, never for data files
  - Validate all inputs in command preamble before execution

- **Windows Compatibility**: File paths in commands should use forward slashes (Node.js normalizes them). Avoid hardcoding Unix-specific paths.

**References**:
- Claude Code Slash Commands: https://code.claude.com/docs/en/slash-commands
- Agent SDK Overview: https://platform.claude.com/docs/en/agent-sdk/overview
- Claude Code Best Practices: https://www.anthropic.com/engineering/claude-code-best-practices
- Multi-Agent Coordination Guide: https://medianeth.dev/blog/claude-code-frameworks-subagents-2025

---

## 4. File Locking Mechanisms in Node.js on Windows

**Decision**: proper-lockfile with exponential backoff retry strategy

**Rationale**:

proper-lockfile is the optimal choice for preventing concurrent write conflicts:

1. **Cross-Platform Atomic Operations**: Uses `mkdir` strategy which works atomically on all file systems, including Windows NTFS and network drives. This is superior to `lockfile` library's `open` with `O_EXCL` flag, which has known issues on network file systems.

2. **Windows Compatibility**: Unlike native file locking APIs that differ between platforms, proper-lockfile provides consistent behavior across Windows, macOS, and Linux using atomic directory creation.

3. **Stale Lock Detection**: Automatically updates lockfile mtime periodically (default: every 5 seconds) to detect stale locks. If a lock holder crashes, locks older than the stale threshold (default: 10 seconds) are automatically released.

4. **Retry Strategy Built-In**: Supports exponential backoff retry configuration out-of-the-box, eliminating need for separate retry libraries.

5. **Inter-Process and Inter-Machine**: Works across multiple Node.js processes and even across networked machines, crucial for potential future distributed agent scenarios.

**Alternatives Considered**:

- **lockfile (npm package)**: Rejected due to network file system incompatibilities and lack of maintenance (last update 2020). proper-lockfile was created specifically to address these shortcomings.

- **Native Windows File Locking (fs.open with flags)**: Rejected because it's platform-specific and doesn't work on network drives. Cross-platform consistency is essential for this project.

- **Lock Files Without Library**: Rejected because implementing atomic operations correctly is complex and error-prone. The race condition window (check-then-create) in naive implementations could cause cache corruption.

- **Database Locks (SQLite, etc.)**: Rejected as over-engineered for simple file caching. Adds unnecessary dependency and complexity.

**Implementation Notes**:

- **Recommended Configuration**:
  ```javascript
  const lockfile = require('proper-lockfile');

  const lockOptions = {
    retries: {
      retries: 5,
      factor: 3,          // Exponential backoff multiplier
      minTimeout: 1000,   // Start with 1-second delay
      maxTimeout: 60000,  // Cap at 60 seconds
      randomize: true     // Add jitter to prevent thundering herd
    },
    stale: 10000,         // Consider lock stale after 10 seconds
    update: 5000          // Update mtime every 5 seconds
  };

  // Acquire lock
  const release = await lockfile.lock('path/to/file.json', lockOptions);
  try {
    // Perform file operations
    await fs.writeFile('path/to/file.json', data);
  } finally {
    await release();  // Always release in finally block
  }
  ```

- **Lock File Naming**: proper-lockfile creates `.lock` suffix files (e.g., `goblin.json.lock`). These should be gitignored: `.cache/**/*.lock`.

- **Cache Write Pattern**:
  1. Acquire lock for `{entity}.json.lock`
  2. Check if file exists (another agent may have written it while waiting)
  3. If exists, validate and return (skip write)
  4. If missing or invalid, fetch data and write
  5. Release lock in finally block

- **Timeout Strategy**:
  - For cache writes: 60-second max timeout is reasonable (network fetch + write)
  - For cache reads: No locking needed (reads are safe concurrently)
  - Exponential backoff prevents resource exhaustion when multiple agents start simultaneously

- **Edge Cases**:
  - **Stale Locks**: If agent crashes mid-write, lock auto-expires after 10 seconds
  - **Race Conditions**: While mkdir is atomic, locks held for <100ms can still have microsecond race windows. Acceptable for 10+ second cache operations.
  - **Advisory Locking**: Only protects against other processes using proper-lockfile. External file modifications (manual edits, other tools) are not prevented.

- **Windows-Specific Notes**:
  - NTFS handles mkdir atomically without special configuration
  - No need for Windows-specific file locking APIs
  - Lockfiles work identically across all platforms

**References**:
- proper-lockfile Documentation: https://www.npmjs.com/package/proper-lockfile
- GitHub Repository: https://github.com/moxystudio/node-proper-lockfile
- Node.js File Locking Guide: https://blog.logrocket.com/understanding-node-js-file-locking/
- Retry Strategy Best Practices: https://v-checha.medium.com/advanced-node-js-patterns-implementing-robust-retry-logic-656cf70f8ee9

---

## 5. JSON Schema Validation for Cached D&D Data

**Decision**: Zod with TypeScript-first schemas

**Rationale**:

Zod is the superior choice for validating cached 5e.tools JSON data:

1. **TypeScript Integration**: Zod automatically infers TypeScript types from schemas using `z.infer<typeof schema>`, eliminating the need to maintain separate type definitions. For a TypeScript-heavy project like WW5E, this is a massive productivity boost and prevents type/schema drift.

2. **Runtime Type Safety**: Zod validates data at runtime and returns strongly-typed results. When validation succeeds, you get a typed object; when it fails, you get detailed error messages. This bridges the gap between static and runtime types.

3. **Composability**: Zod schemas are highly composable, perfect for D&D data structures that share common patterns (e.g., all entities have `name`, `source`, `page` fields). Base schemas can be extended and reused.

4. **Developer Experience**: Zod's API is intuitive and reads like natural language. Error messages are clear and actionable, making debugging cache corruption straightforward.

5. **Zero Dependencies**: Zod has no external dependencies, keeping the project lightweight and reducing security surface area.

6. **Performance**: While not as fast as AJV for high-throughput scenarios, Zod is plenty fast for cache validation (typically <1ms per entity). The ergonomics outweigh the minor performance difference.

**Alternatives Considered**:

- **AJV**: While AJV is the fastest validator and supports JSON Schema standards, it requires maintaining separate JSON Schema files and TypeScript types. For this project's needs, the type inference benefits of Zod outweigh AJV's raw speed. AJV would be better for validating thousands of schemas per second; WW5E validates dozens at most during cache writes.

  - **Standalone Mode Note**: AJV's standalone mode (precompiling schemas at build time) is powerful for production deployments but adds build complexity unnecessary for this use case.

- **Joi**: Rejected because Joi is JavaScript-first and doesn't automatically generate TypeScript types. Tools like `joi-to-typescript` exist but are third-party and add friction. Joi also has a larger bundle size and more dependencies than Zod.

- **Yup**: Rejected for similar reasons as Joi - poor TypeScript integration compared to Zod. Yup is more oriented toward form validation in React applications rather than backend data validation.

- **class-validator**: Rejected because it requires defining classes with decorators, which is more verbose than Zod's schema approach. Also slower than Zod according to benchmarks.

**Implementation Notes**:

- **Base Schema Pattern**:
  ```typescript
  import { z } from 'zod';

  // Common fields across all 5e.tools entities
  const Base5eEntity = z.object({
    name: z.string(),
    source: z.string(),
    page: z.number().optional(),
    _copy: z.object({
      name: z.string(),
      source: z.string(),
    }).optional(),
  });

  // Monster-specific schema
  const MonsterSchema = Base5eEntity.extend({
    size: z.enum(['T', 'S', 'M', 'L', 'H', 'G']),
    type: z.union([
      z.string(),
      z.object({
        type: z.string(),
        tags: z.array(z.string()).optional(),
      }),
    ]),
    ac: z.array(z.union([
      z.number(),
      z.object({
        ac: z.number(),
        from: z.array(z.string()).optional(),
      }),
    ])),
    hp: z.object({
      average: z.number().optional(),
      formula: z.string().optional(),
      special: z.string().optional(),
    }),
    speed: z.record(z.union([z.number(), z.string()])),
    str: z.number(),
    dex: z.number(),
    con: z.number(),
    int: z.number(),
    wis: z.number(),
    cha: z.number(),
    // ... additional monster-specific fields
  });

  type Monster = z.infer<typeof MonsterSchema>;
  ```

- **Validation Patterns**:
  ```typescript
  // Validate and get typed result
  const result = MonsterSchema.safeParse(cachedData);
  if (!result.success) {
    console.error('Cache corruption detected:', result.error.format());
    // Re-fetch from source
  } else {
    const monster: Monster = result.data;  // Fully typed
    // Use validated data
  }
  ```

- **Schema Version Compatibility**:
  - Include `_schemaVersion` field in cache files: `z.literal('1.0.0')`
  - When schema changes, increment version and provide migration logic
  - Reject cached data with mismatched versions to prevent subtle bugs

- **Partial Validation**:
  - Use `.partial()` for optional fields during incremental fetches
  - Use `.pick()` or `.omit()` to validate subsets of data

- **Custom Validation Rules**:
  ```typescript
  const MonsterNameSchema = z.string().refine(
    (name) => name.length > 0 && name.length < 100,
    { message: "Monster name must be 1-100 characters" }
  );
  ```

- **Performance Considerations**:
  - Zod validation is fast (~0.1-1ms per entity) but not free
  - For bulk operations (validating 1000+ monsters), consider caching parsed schemas
  - Only validate on cache write and initial read, not on every access

- **Error Handling**:
  - Zod provides detailed error paths (e.g., `monster.hp.formula: Expected string, received number`)
  - Log validation failures with full error context for debugging
  - Treat validation failures as cache corruption - discard and re-fetch

**References**:
- Zod Documentation: https://zod.dev/
- TypeScript Integration Guide: https://zod.dev/api#type-inference
- Zod vs Other Validators: https://www.bitovi.com/blog/comparing-schema-validation-libraries-ajv-joi-yup-and-zod
- Performance Comparison: https://medium.com/@khanshahid9283/ajv-vs-class-validator-vs-joi-vs-yup-vs-zod-a-runtime-validator-comparison-051ca71c44f1
- GitHub Repository: https://github.com/colinhacks/zod

---

## Additional Research Findings

### 5e.tools Data Structure Notes

From examining GitHub mirrors and schema documentation:

- **Monster Fields**: `name`, `size`, `type`, `ac`, `hp`, `speed`, ability scores (`str`, `dex`, `con`, `int`, `wis`, `cha`), `passive`, `cr`, `trait`, `action`, `legendary`, `source`, `page`
- **Spell Fields**: `name`, `level`, `school`, `time`, `range`, `components`, `duration`, `entries`, `classes`, `source`, `page`
- **Item Fields**: `name`, `type`, `rarity`, `weight`, `value`, `entries`, `source`, `page`

All entities use `source` abbreviations (e.g., `PHB` = Player's Handbook, `MM` = Monster Manual) and `page` references.

### Claude Code Agent Patterns

Research revealed these coordination patterns:

1. **Sequential Pipeline**: Orchestrator → Agent A → Agent B → Result (data passed via files)
2. **Parallel Fan-Out**: Orchestrator spawns multiple agents, each writes to separate cache files
3. **Hierarchical**: Orchestrator delegates to manager agents, which spawn worker agents

For WW5E, sequential pipeline is simplest: `/ww5e-generate monster-name` → calls fetch agent → calls flavor agent → outputs final content.

### Windows Development Considerations

All recommended tools (Vitest, Playwright, proper-lockfile, Zod) are fully cross-platform and tested on Windows. No platform-specific workarounds needed. Use forward slashes in file paths within code; Node.js normalizes them correctly.

---

## Recommended Technology Stack Summary

| Component | Technology | Primary Reason |
|-----------|-----------|----------------|
| Test Framework | Vitest | Native ESM, memfs integration, Playwright support |
| Data Extraction | Playwright + GitHub API | Handles SPA, HAR caching, direct JSON access |
| Slash Commands | Claude Code SDK | File-based, version-controlled, agent coordination |
| File Locking | proper-lockfile | Cross-platform atomic mkdir, exponential backoff |
| Schema Validation | Zod | TypeScript-first, type inference, composability |

This stack provides a deterministic, offline-capable, Windows-compatible foundation for the WW5E Content Writer agent swarm architecture.
