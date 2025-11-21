# WW5E Content Writer

**Deterministic D&D 5E content generation using research and flavor agents**

Generate immersive, mechanically accurate D&D 5E content with setting-appropriate tone. All content is deterministic, fully traceable, and works offline after initial fetch.

---

## Features

- **Research Agent** (`/dnd.research`) - Fetch D&D entities from 5e.tools, cache locally with metadata
- **Flavor Agent** (`/dnd.flavor`) - Apply setting-appropriate tone while preserving game mechanics
- **Validation Agent** (`/dnd.validate`) - Verify citations, mechanical correctness, cross-references
- **Deterministic** - Same inputs always produce identical outputs (SHA256 verified)
- **Offline-Capable** - Works without network after initial fetch
- **Fully Traceable** - Every piece of content cites its source

---

## Quick Start

```bash
# Install dependencies
npm install

# Research a D&D entity
/dnd.research vampire

# Create base stat block (manual or future /dnd.monster command)
# Save to vampire-lord.md with source citation

# Apply gothic horror tone
/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md

# Validate final output
/dnd.validate vampire-lord-flavored.md
```

**Full walkthrough:** See [examples/quickstart-walkthrough.md](examples/quickstart-walkthrough.md)

---

## Installation

### Prerequisites

- Node.js 18.x or later
- Windows (PowerShell) or Unix-like system

### Setup

```bash
# Clone repository
git clone <repository-url>
cd ww5e

# Install dependencies
npm install

# Verify installation
npm test
npm run type-check
```

---

## Command Naming Convention

All D&D content generation commands follow the `/dnd-` prefix pattern for consistency and discoverability:

- **Pattern**: `/dnd-<action>`
- **Purpose**: Groups all D&D commands together, making them easy to discover via autocomplete
- **Examples**:
  - `/dnd-npc` - Generate D&D 5E NPCs
  - `/dnd-research` - Fetch D&D entities from 5e.tools
  - `/dnd-flavor` - Apply setting-appropriate tone
  - `/dnd-validate` - Verify citations and mechanics

**Future D&D Commands** (planned):
- `/dnd-monster` - Generate monster stat blocks
- `/dnd-spell` - Generate spell descriptions
- `/dnd-encounter` - Generate combat encounters
- `/dnd-item` - Generate magic items
- `/dnd-location` - Generate adventure locations

**Note**: Project management commands use a different pattern (`/speckit.*`) and are not prefixed with `/dnd-`.

---

## Commands

### `/dnd.research <entity-name>`

Fetch D&D content from 5e.tools and cache locally.

```bash
# Basic usage
/dnd.research vampire

# Specify category
/dnd.research fireball --category spells

# Force re-fetch
/dnd.research vampire --force-refetch
```

**Output:**
- `/sources/5etools/{category}/{entity}.json` - Cached entity data
- `/sources/5etools/{category}/{entity}.meta.json` - Metadata (hash, timestamp)
- `{entity}-research.md` - Research document with citations

---

### `/dnd.flavor <content-file>`

Apply setting-appropriate tone to content.

```bash
# Gothic horror tone
/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md

# Comedic tone
/dnd.flavor goblin-raider.md --setting examples/settings/comedic-fantasy.md

# Neutral tone (default)
/dnd.flavor wizard-npc.md

# Custom output path
/dnd.flavor dragon.md --setting epic-fantasy.md --output content/dragon-final.md
```

**What it does:**
- Generates appearance/behavior/lair descriptions
- Applies tone from setting document
- **Preserves all mechanical values exactly**
- Validates mechanical preservation
- Checks content policy compliance

**Output:** `{content-file}-flavored.md` (or custom path)

---

### `/dnd.validate <content-file>`

Validate content for quality gates.

```bash
# Basic validation
/dnd.validate vampire-lord-flavored.md

# Strict mode (fail on warnings)
/dnd.validate vampire-lord-flavored.md --strict
```

**Checks:**
- Citations resolve to existing cache files
- Mechanical correctness (CR, ability modifiers, proficiency bonuses)
- Cross-references (spell/monster/item names)
- No unresolved `[NEEDS_VERIFICATION]` markers

---

## Settings

Setting documents define campaign tone. Three examples provided:

### Gothic Horror
- **Tone:** Dark, ominous, macabre
- **Audience:** R-rated (mature themes)
- **Example:** "Eyes that burn with unholy crimson hunger"
- **File:** `examples/settings/gothic-horror.md`

### Comedic Fantasy
- **Tone:** Humorous, whimsical, absurd
- **Audience:** PG-13 (family-friendly)
- **Example:** "Eyes that glow red like a low-battery indicator"
- **File:** `examples/settings/comedic-fantasy.md`

### Neutral
- **Tone:** Descriptive, balanced, professional
- **Audience:** General (PG-13)
- **Example:** "Eyes glow red, displaying predatory nature"
- **File:** `examples/settings/neutral.md`

**Create custom settings:** Copy and modify an example to match your campaign.

---

## Architecture

```
5e.tools (web) → /dnd.research → Cache → /dnd.flavor → Output
                                     ↓
                              /dnd.validate → Quality Gates
```

**Key Principles:**
1. **Fetch once, cache forever** - Network only needed for initial fetch
2. **Deterministic output** - Identical inputs → identical outputs
3. **Mechanical preservation** - Flavor never alters game rules
4. **Full traceability** - All content cites sources
5. **Quality gates** - Pre-commit hooks ensure content validity

**Details:** See [ARCHITECTURE.md](ARCHITECTURE.md)

---

## Project Structure

```
.claude/
├── commands/          # Slash commands (agents)
│   ├── dnd-research.md
│   ├── dnd-flavor.md
│   └── dnd-validate.md

sources/
└── 5etools/          # Cached D&D data
    ├── monsters/
    ├── spells/
    └── items/

.specify/
├── templates/        # Content templates
│   ├── monster-template.md
│   ├── spell-template.md
│   └── setting-template.md
└── scripts/
    └── hooks/        # Git hooks
        └── pre-commit.ps1

src/
├── schemas/          # Zod schemas
├── fetch/            # Data fetchers
├── cache/            # Cache management
├── flavor/           # Tone application
├── validation/       # Quality gates
└── utils/            # Shared utilities

examples/
├── settings/         # Example setting documents
└── quickstart-walkthrough.md

tests/
├── unit/             # Unit tests (optional)
└── integration/      # Integration tests (optional)
```

---

## Development

### Run Tests
```bash
npm test                  # All tests
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
npm run test:coverage     # With coverage report
```

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

---

## Pre-Commit Validation

Install the pre-commit hook to validate content before commits:

```powershell
# Windows (PowerShell)
Copy-Item .specify\scripts\hooks\pre-commit.ps1 .git\hooks\pre-commit
```

```bash
# Unix
cp .specify/scripts/hooks/pre-commit.ps1 .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

**What it does:**
- Validates all staged `.md` files
- Checks citations, mechanics, cross-references
- Prevents commit if validation fails
- **Bypass (not recommended):** `git commit --no-verify`

---

## Examples

### Research Workflow
```bash
# Research a monster
/dnd.research vampire

# Check cached data
cat sources/5etools/monsters/vampire.json
cat sources/5etools/monsters/vampire.meta.json

# Read research document
cat vampire-research.md
```

### Flavor Workflow
```bash
# Create base stat block (manual)
# Save to vampire-lord.md with source citation

# Apply gothic tone
/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md

# Review output
cat vampire-lord-flavored.md

# Validate
/dnd.validate vampire-lord-flavored.md
```

### Determinism Verification
```bash
# Run twice
/dnd.flavor vampire-lord.md --setting gothic-horror.md --output run1.md
/dnd.flavor vampire-lord.md --setting gothic-horror.md --output run2.md

# Compare hashes
npx tsx -e "
import { compareFileHashes } from './src/utils/hash-compare.js';
const result = await compareFileHashes('run1.md', 'run2.md');
console.log(result.identical ? 'PASS: Deterministic' : 'FAIL: Non-deterministic');
"
```

---

## Troubleshooting

### "Entity not found"
**Cause:** Entity name doesn't match 5e.tools
**Solution:** Check spelling, try `--category` flag

### "Source cache not found"
**Cause:** Entity not cached locally
**Solution:** Run `/dnd.research <entity>` first

### "Mechanical validation errors"
**Cause:** Stat block has incorrect CR, modifiers, etc.
**Solution:** Fix errors before applying flavor, use `/dnd.validate` for details

### "Lock timeout"
**Cause:** Another agent is fetching the same entity
**Solution:** Wait 10 seconds for stale lock expiration

---

## Technology Stack

- **Runtime:** Node.js 18+ with ESM
- **Testing:** Vitest with memfs
- **Data Fetching:** Playwright + GitHub API
- **Schemas:** Zod with TypeScript inference
- **File Locking:** proper-lockfile
- **Agent Framework:** Claude Code Agent SDK

---

## Constitution Principles

This project follows strict principles for determinism and quality:

1. **Source Truth Authority** - All content cites local cached sources
2. **Deterministic Subagent Orchestration** - Clear input/output contracts
3. **Hook-Enforced Quality Gates** - Pre-commit validation
4. **Template-Driven Content Structure** - Consistent formatting
5. **Single-Responsibility Agents** - Each command does one thing well

**Details:** See [.specify/memory/constitution.md](.specify/memory/constitution.md)

---

## Project Status

**Status:** Feature Complete (Core Implementation)

### Completed (Phases 1-5)
- ✓ Project setup and infrastructure
- ✓ Research agent with caching
- ✓ Flavor agent with tone application
- ✓ Validation agent with quality gates
- ✓ Pre-commit hooks
- ✓ Example settings and documentation

### Pending (Optional)
- Phase 6: Additional polish and examples
- Unit and integration tests (optional)

---

## Contributing

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for:
- How to add new entity types
- How to extend agents
- Code style guidelines
- Testing requirements

---

## License

ISC

---

## Links

- **Quickstart:** [examples/quickstart-walkthrough.md](examples/quickstart-walkthrough.md)
- **Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **Feature Spec:** [specs/001-deterministic-agents/spec.md](specs/001-deterministic-agents/spec.md)
- **Data Model:** [specs/001-deterministic-agents/data-model.md](specs/001-deterministic-agents/data-model.md)
- **Agent Contracts:** [specs/001-deterministic-agents/contracts/](specs/001-deterministic-agents/contracts/)

---

## Acknowledgments

- **5e.tools** - Source of D&D 5E data
- **Playwright** - Web automation and data extraction
- **Zod** - Schema validation
- **Claude Code** - Agent framework and orchestration

---

**Generate immersive, mechanically accurate D&D content with confidence.**
