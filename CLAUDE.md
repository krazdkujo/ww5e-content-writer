# WW5E Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-11-19

## Active Technologies
- JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment + Claude Code Agent SDK (swarm orchestration), Playwright (web automation for 5e.tools fetching), file-system operations (caching and version history) (002-enemy-generator)
- File-based storage in `sources/enemies/` with version history tracking, project settings in JSON/YAML (002-enemy-generator)
- JavaScript/TypeScript (Node.js 18+) with ES modules (003-npc-slash-command)
- File-based in `sources/enemies/{slug}/` with version tracking (v1.md, v2.md, etc.) and metadata.json files (003-npc-slash-command)

- JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment + Playwright (web automation), Claude Code Agent SDK (swarm orchestration), file-system operations (caching) (001-deterministic-agents)

## Project Structure

```text
src/
tests/
```

## Commands

npm test; npm run lint

## Code Style

JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment: Follow standard conventions

## Recent Changes
- 003-npc-slash-command: Added JavaScript/TypeScript (Node.js 18+) with ES modules
- 002-enemy-generator: Added JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment + Claude Code Agent SDK (swarm orchestration), Playwright (web automation for 5e.tools fetching), file-system operations (caching and version history)

- 001-deterministic-agents: Added JavaScript/TypeScript (Node.js latest LTS) - Claude Code agent runtime environment + Playwright (web automation), Claude Code Agent SDK (swarm orchestration), file-system operations (caching)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
