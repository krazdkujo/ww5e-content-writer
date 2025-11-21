# Data Model: Slash Command Naming

**Feature**: Standardize Slash Command Naming
**Date**: 2025-11-20

## Overview

This data model defines the conceptual structure for slash command naming patterns and organization within the WW5E Content Writer project.

## Entities

### SlashCommand

A user-invokable command that triggers specific functionality within Claude Code.

**Attributes**:
- `name` (string): The command invocation name (e.g., "dnd-npc")
- `invocation` (string): Full invocation syntax (e.g., "/dnd-npc")
- `filePath` (string): File system path to command definition (e.g., ".claude/commands/dnd-npc.md")
- `category` (CommandCategory): The category/domain this command belongs to
- `description` (string): Brief description of command purpose
- `allowedTools` (string[]): List of tools the command can use
- `argumentHint` (string): Usage hint for command arguments
- `implementation` (string, optional): Path to implementation script

**Validation Rules**:
- `name` must be lowercase
- `name` must match category's naming pattern
- `filePath` must match pattern `.claude/commands/{name}.md`
- `invocation` must equal `/{name}`

**Relationships**:
- Belongs to one `CommandCategory`
- May reference implementation scripts

**Example Instance**:
```json
{
  "name": "dnd-npc",
  "invocation": "/dnd-npc",
  "filePath": ".claude/commands/dnd-npc.md",
  "category": "D&D Content",
  "description": "Generate D&D 5E NPCs deterministically",
  "allowedTools": ["Bash"],
  "argumentHint": "[--quick] [--party-size <n>] ...",
  "implementation": "src/commands/npc.ts"
}
```

### CommandCategory

A logical grouping of related slash commands by domain or purpose.

**Attributes**:
- `name` (string): Category display name
- `prefix` (string): Command name prefix pattern
- `separator` (string): Separator character between prefix and action ("-" or ".")
- `pattern` (string): Regular expression pattern for command names in this category
- `purpose` (string): Description of category purpose

**Validation Rules**:
- `prefix` must be unique across all categories
- `pattern` must match actual command naming convention
- All commands in category must follow the pattern

**Relationships**:
- Has many `SlashCommand` instances

**Example Instances**:

```json
{
  "name": "D&D Content",
  "prefix": "dnd",
  "separator": "-",
  "pattern": "^dnd-[a-z]+$",
  "purpose": "Generate and manage D&D 5E content"
}
```

```json
{
  "name": "Project Management",
  "prefix": "speckit",
  "separator": ".",
  "pattern": "^speckit\\.[a-z]+$",
  "purpose": "Specification and planning workflow tools"
}
```

### CommandReference

A reference to a slash command from code, documentation, or configuration.

**Attributes**:
- `sourceFile` (string): File containing the reference
- `lineNumber` (number): Line number of reference
- `referenceType` (ReferenceType): Type of reference
- `commandName` (string): Name of referenced command
- `context` (string): Surrounding text context

**Enumerations**:
- `ReferenceType`: "INVOCATION" | "DOCUMENTATION" | "TEST" | "IMPLEMENTATION"

**Relationships**:
- References one `SlashCommand`

**Example Instance**:
```json
{
  "sourceFile": "specs/003-npc-slash-command/quickstart.md",
  "lineNumber": 42,
  "referenceType": "DOCUMENTATION",
  "commandName": "npc",
  "context": "Use `/npc --quick` to generate..."
}
```

## Naming Patterns

### Pattern Definitions

**D&D Content Pattern**:
```text
Format: /dnd-<action>
Components:
  - Prefix: "dnd"
  - Separator: "-"
  - Action: lowercase verb describing command purpose

Examples:
  - /dnd-npc (generate NPC)
  - /dnd-research (research entity)
  - /dnd-flavor (apply flavor)
  - /dnd-validate (validate content)

Regex: ^dnd-[a-z]+$
```

**Project Management Pattern**:
```text
Format: /speckit.<action>
Components:
  - Namespace: "speckit"
  - Separator: "."
  - Action: lowercase verb describing command purpose

Examples:
  - /speckit.specify (create spec)
  - /speckit.plan (create plan)
  - /speckit.tasks (generate tasks)

Regex: ^speckit\.[a-z]+$
```

**Simple Command Pattern** (future use):
```text
Format: /<action>
Components:
  - Action: single lowercase verb

Examples:
  - /help
  - /clear
  - /reset

Regex: ^[a-z]+$
```

## Migration Model

### CommandMigration

Represents a command rename operation.

**Attributes**:
- `oldName` (string): Previous command name
- `newName` (string): New command name
- `reason` (string): Rationale for migration
- `breakingChange` (boolean): Whether this breaks existing usage
- `affectedFiles` (CommandReference[]): List of files requiring updates

**Operations**:
- `findReferences()`: Locate all references to old command name
- `updateReferences()`: Replace old name with new name in all locations
- `validateMigration()`: Verify migration completed successfully

**Example Instance**:
```json
{
  "oldName": "npc",
  "newName": "dnd-npc",
  "reason": "Standardize D&D command naming with dnd- prefix",
  "breakingChange": true,
  "affectedFiles": [
    {
      "sourceFile": ".claude/commands/npc.md",
      "referenceType": "INVOCATION"
    },
    {
      "sourceFile": "src/commands/npc.ts",
      "referenceType": "IMPLEMENTATION"
    },
    // ... 10 more files
  ]
}
```

## Validation Rules

### Command Name Validation

**For D&D Content Commands**:
```typescript
function validateDnDCommandName(name: string): boolean {
  // Must start with "dnd-"
  if (!name.startsWith('dnd-')) return false;

  // Must be all lowercase
  if (name !== name.toLowerCase()) return false;

  // Must contain only letters and hyphens after prefix
  if (!/^dnd-[a-z-]+$/.test(name)) return false;

  // Action part must be at least 2 characters
  const action = name.substring(4);
  if (action.length < 2) return false;

  return true;
}
```

**For Project Management Commands**:
```typescript
function validateSpeckitCommandName(name: string): boolean {
  // Must start with "speckit."
  if (!name.startsWith('speckit.')) return false;

  // Must be all lowercase
  if (name !== name.toLowerCase()) return false;

  // Must contain only letters after namespace
  if (!/^speckit\.[a-z]+$/.test(name)) return false;

  // Action part must be at least 3 characters
  const action = name.substring(8);
  if (action.length < 3) return false;

  return true;
}
```

### File Path Consistency

```typescript
function validateCommandFilePath(command: SlashCommand): boolean {
  const expectedPath = `.claude/commands/${command.name}.md`;
  return command.filePath === expectedPath;
}
```

### Invocation Consistency

```typescript
function validateCommandInvocation(command: SlashCommand): boolean {
  const expectedInvocation = `/${command.name}`;
  return command.invocation === expectedInvocation;
}
```

## State Transitions

### Command Lifecycle

```text
[Planned] → [Implemented] → [Documented] → [Active] → [Deprecated] → [Renamed/Removed]
```

**States**:
1. **Planned**: Command specified but not yet implemented
2. **Implemented**: Command file exists and functional
3. **Documented**: Command documented in README/guides
4. **Active**: Command in regular use
5. **Deprecated**: Command marked for removal (still functional)
6. **Renamed**: Command moved to new name (old name removed)
7. **Removed**: Command deleted entirely

### Migration States

```text
[Identified] → [Analyzed] → [Planned] → [Executed] → [Validated] → [Complete]
```

**States**:
1. **Identified**: Rename need identified (e.g., inconsistent naming)
2. **Analyzed**: Impact assessed, references found
3. **Planned**: Migration strategy documented
4. **Executed**: Files renamed, references updated
5. **Validated**: Tests pass, command functional
6. **Complete**: Migration merged to main branch

## Current State (Before Migration)

### Existing Commands by Category

**D&D Content** (3 correct, 1 needs migration):
- `/dnd-research` - Active, correct naming
- `/dnd-flavor` - Active, correct naming
- `/dnd-validate` - Active, correct naming
- `/npc` - Active, NEEDS MIGRATION → `/dnd-npc`

**Project Management** (9 commands, all correct):
- `/speckit.specify` - Active
- `/speckit.plan` - Active
- `/speckit.tasks` - Active
- `/speckit.clarify` - Active
- `/speckit.analyze` - Active
- `/speckit.checklist` - Active
- `/speckit.constitution` - Active
- `/speckit.implement` - Active
- `/speckit.taskstoissues` - Active

## Target State (After Migration)

### All Commands Following Conventions

**D&D Content** (4 commands, all correct):
- `/dnd-npc` - Active (renamed from `/npc`)
- `/dnd-research` - Active
- `/dnd-flavor` - Active
- `/dnd-validate` - Active

**Project Management** (9 commands, unchanged):
- (All `/speckit.*` commands remain the same)

## Future Extensions

### Potential New Categories

**Adventures**:
- Pattern: `/adventure-<action>`
- Examples: `/adventure-generate`, `/adventure-balance`

**Campaign Management**:
- Pattern: `/campaign-<action>`
- Examples: `/campaign-create`, `/campaign-timeline`

**Utilities**:
- Pattern: `/<action>` (simple, no prefix)
- Examples: `/help`, `/version`, `/config`

### Potential New D&D Commands

Following established `/dnd-` pattern:
- `/dnd-monster` - Generate monster stat blocks
- `/dnd-spell` - Generate spell descriptions
- `/dnd-encounter` - Generate combat encounters
- `/dnd-item` - Generate magic items
- `/dnd-location` - Generate adventure locations
- `/dnd-loot` - Generate treasure hoards
- `/dnd-trap` - Generate traps and hazards
- `/dnd-puzzle` - Generate puzzles and challenges

## Relationships Diagram

```text
CommandCategory
├── name: "D&D Content"
├── prefix: "dnd"
└── commands[]
    ├── SlashCommand (dnd-npc)
    │   ├── name: "dnd-npc"
    │   ├── invocation: "/dnd-npc"
    │   ├── filePath: ".claude/commands/dnd-npc.md"
    │   └── references[]
    │       ├── CommandReference (quickstart.md)
    │       ├── CommandReference (npc.ts)
    │       └── CommandReference (npcCommand.test.ts)
    ├── SlashCommand (dnd-research)
    ├── SlashCommand (dnd-flavor)
    └── SlashCommand (dnd-validate)
```

## Consistency Constraints

### Cross-Entity Constraints

1. **File Path Matches Name**:
   - For all commands: `filePath === .claude/commands/{name}.md`

2. **Invocation Matches Name**:
   - For all commands: `invocation === /{name}`

3. **Name Matches Category Pattern**:
   - For D&D commands: `name matches ^dnd-[a-z]+$`
   - For speckit commands: `name matches ^speckit\.[a-z]+$`

4. **References Are Valid**:
   - All `CommandReference.commandName` must exist as a `SlashCommand.name`
   - After migration: No references should point to old command names

5. **No Name Collisions**:
   - All `SlashCommand.name` values must be unique
   - All `SlashCommand.invocation` values must be unique

## Summary

This data model defines:
- Three core entities: `SlashCommand`, `CommandCategory`, `CommandReference`
- Two naming patterns: domain-prefixed (`/dnd-*`) and hierarchical (`/speckit.*`)
- One migration entity: `CommandMigration`
- Validation rules ensuring naming consistency
- State transitions for command lifecycle and migrations
- Current state (1 command needs migration)
- Target state (all commands following conventions)

The model supports the migration from `/npc` to `/dnd-npc` while establishing clear patterns for future command additions.
