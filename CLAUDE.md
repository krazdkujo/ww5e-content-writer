# WW5E Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-11-20

## Active Technologies
- JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment + Claude Code Agent SDK (swarm orchestration), Playwright (web automation for 5e.tools fetching), file-system operations (caching and version history) (002-enemy-generator)
- File-based storage in `sources/enemies/` with version history tracking, project settings in JSON/YAML (002-enemy-generator)
- JavaScript/TypeScript (Node.js 18+) with ES modules (003-npc-slash-command)
- File-based in `sources/enemies/{slug}/` with version tracking (v1.md, v2.md, etc.) and metadata.json files (003-npc-slash-command)
- JavaScript/TypeScript (Node.js 18+) + Existing project dependencies (no new dependencies required) (004-rename-slash-commands)
- File-based slash commands in `.claude/commands/` directory (004-rename-slash-commands)
- TypeScript with Node.js 18+ (ES modules), Zod validation, proper-lockfile for atomic writes (005-npc-file-improvements)
- Enhanced file naming: {slug}-v{number}.md pattern, CR documentation files: {slug}-v{number}-cr.md (005-npc-file-improvements)
- TypeScript with Node.js 18+ (ES modules), Zod validation for custom ability parsing, natural language processing for ability descriptions, existing tone-applicator system for flavor generation (006-npc-flavor-integration)
- Integrated flavor generation in NPC stat blocks: appearance, behavior, personality sections; custom abilities with natural language input; setting-based tone application (006-npc-flavor-integration)
- Markdown (CommonMark + GitHub Flavored Markdown) + None (pure documentation) (007-dnd-session-guide)
- Single markdown file in `/guides/` directory (007-dnd-session-guide)
- TypeScript with Node.js 18+ (ES modules) + Existing project dependencies (no new dependencies required) - readline/promises, fs, path (008-dnd-session-command)
- File-based output to `sessions/` directory (markdown files) or terminal display (008-dnd-session-command)
- TypeScript with Node.js 18+ (ES modules) + readline/promises, fs, path (existing dependencies - no new dependencies required) (010-session-output-structure)
- File-based in `sessions/{session-slug}/` directory structure (010-session-output-structure)

- JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment + Playwright (web automation), Claude Code Agent SDK (swarm orchestration), file-system operations (caching) (001-deterministic-agents)

## Project Structure

```text
src/
├── models/           # Data models (EnemyStatBlock, CRDocumentation, CustomAbility, FlavorElements)
├── services/         # Business logic (versionHistory, crDocumentation, flavorGenerator, customAbilityIntegrator)
├── flavor/           # Flavor generation (tone-applicator, mechanics-extractor, flavor-validator)
├── utils/            # Utilities (fileStorage, markdownFormatter)
└── commands/         # Slash command entry points (npc.ts)
tests/
├── unit/             # Unit tests for services and models
└── integration/      # End-to-end workflow tests
```

## Commands

npm test; npm run lint

## Code Style

JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment: Follow standard conventions

## Recent Changes
- 010-session-output-structure: Added TypeScript with Node.js 18+ (ES modules) + readline/promises, fs, path (existing dependencies - no new dependencies required)
- 009-session-location-flavor: Added TypeScript with Node.js 18+ (ES modules) + Existing project dependencies (no new dependencies required) - readline/promises, fs, path
- 008-dnd-session-command: Added TypeScript with Node.js 18+ (ES modules) + Existing project dependencies (no new dependencies required) - readline/promises, fs, path


<!-- MANUAL ADDITIONS START -->
## Slash Command Naming Convention

All D&D content generation slash commands MUST use the `/dnd-` prefix pattern:

**Pattern**: `/dnd-<action>`

**Rationale**:
- **Discoverability**: Users can type `/dnd-` and tab-complete to see all D&D commands
- **Consistency**: All D&D tools grouped under one namespace
- **Clarity**: Distinguishes D&D commands from project management commands (`/speckit.*`)

**Current Commands**:
- `/dnd-npc` - Generate D&D 5E NPCs
- `/dnd-research` - Fetch D&D entities from 5e.tools
- `/dnd-flavor` - Apply setting-appropriate tone
- `/dnd-validate` - Verify citations and mechanics

**Future Commands** (when implementing new D&D features):
- `/dnd-monster` - Generate monster stat blocks
- `/dnd-spell` - Generate spell descriptions
- `/dnd-encounter` - Generate combat encounters
- `/dnd-item` - Generate magic items
- `/dnd-location` - Generate adventure locations

**DO NOT** create D&D commands without the `/dnd-` prefix.
<!-- MANUAL ADDITIONS END -->
