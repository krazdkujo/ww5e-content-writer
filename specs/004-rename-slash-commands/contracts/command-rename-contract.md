# Contract: Command Rename Operation

**Operation**: Slash Command Rename
**Date**: 2025-11-20
**Status**: Specification

## Overview

This contract defines the interface and behavior for renaming a slash command while preserving its complete functionality and updating all references throughout the codebase.

## Operation Signature

```typescript
interface RenameCommandOperation {
  input: RenameCommandInput;
  output: RenameCommandOutput;
  sideEffects: SideEffect[];
  validations: Validation[];
}
```

## Input Contract

### RenameCommandInput

```typescript
interface RenameCommandInput {
  // Source command details
  oldCommandName: string;           // e.g., "npc"
  oldCommandFile: string;           // e.g., ".claude/commands/npc.md"

  // Target command details
  newCommandName: string;           // e.g., "dnd-npc"
  newCommandFile: string;           // e.g., ".claude/commands/dnd-npc.md"

  // Configuration
  updateReferences: boolean;        // Whether to update references in other files
  validateFunctionality: boolean;   // Whether to test command after rename

  // Optional metadata
  reason?: string;                  // Reason for rename
  breakingChange?: boolean;         // Whether this is a breaking change
}
```

### Input Validation Rules

**oldCommandName**:
- MUST be non-empty string
- MUST match existing command in `.claude/commands/`
- MUST NOT start with "/"

**oldCommandFile**:
- MUST exist in file system
- MUST be readable
- MUST match pattern `.claude/commands/{oldCommandName}.md`

**newCommandName**:
- MUST be non-empty string
- MUST NOT match existing command name
- MUST NOT start with "/"
- MUST follow category naming pattern:
  - D&D commands: `^dnd-[a-z-]+$`
  - Speckit commands: `^speckit\.[a-z]+$`

**newCommandFile**:
- MUST NOT already exist
- MUST match pattern `.claude/commands/{newCommandName}.md`

## Output Contract

### RenameCommandOutput

```typescript
interface RenameCommandOutput {
  // Rename operation results
  success: boolean;
  oldCommandRemoved: boolean;
  newCommandCreated: boolean;

  // Reference update results
  referencesFound: number;
  referencesUpdated: number;
  updateFailures: UpdateFailure[];

  // Validation results
  functionalityPreserved: boolean;
  testsPassed: boolean;

  // Affected files
  affectedFiles: AffectedFile[];

  // Summary
  message: string;
}

interface UpdateFailure {
  file: string;
  reason: string;
  line?: number;
}

interface AffectedFile {
  path: string;
  changeType: "RENAMED" | "UPDATED";
  referencesUpdated: number;
}
```

### Output Guarantees

**On Success** (`success === true`):
- `oldCommandRemoved === true`
- `newCommandCreated === true`
- `referencesUpdated === referencesFound`
- `updateFailures.length === 0`
- `functionalityPreserved === true`
- Command invokable with new name
- Command not invokable with old name

**On Failure** (`success === false`):
- Original command file unchanged (rollback)
- No new command file created
- No references updated
- `message` explains failure reason

## Side Effects

### File System Changes

```typescript
interface SideEffect {
  type: "FILE_RENAME" | "FILE_UPDATE" | "FILE_CREATE" | "FILE_DELETE";
  path: string;
  before?: string;  // Previous state (for rollback)
  after?: string;   // New state
}
```

**Expected Side Effects**:

1. **Command File Rename**:
   ```typescript
   {
     type: "FILE_RENAME",
     path: ".claude/commands/npc.md → .claude/commands/dnd-npc.md",
     before: "npc.md",
     after: "dnd-npc.md"
   }
   ```

2. **Implementation File Update**:
   ```typescript
   {
     type: "FILE_UPDATE",
     path: "src/commands/npc.ts",
     before: "// Content with /npc references",
     after: "// Content with /dnd-npc references"
   }
   ```

3. **Test File Update**:
   ```typescript
   {
     type: "FILE_UPDATE",
     path: "tests/integration/npcCommand.test.ts",
     before: "// Tests with /npc references",
     after: "// Tests with /dnd-npc references"
   }
   ```

4. **Documentation Updates** (7 files):
   ```typescript
   {
     type: "FILE_UPDATE",
     path: "specs/003-npc-slash-command/*.md",
     before: "// Docs with /npc references",
     after: "// Docs with /dnd-npc references"
   }
   ```

## Validation Contract

### Pre-Conditions

```typescript
interface PreConditions {
  commandExists: boolean;           // Old command file exists
  commandReadable: boolean;         // Old command file is readable
  newNameAvailable: boolean;        // New command name not taken
  newPathAvailable: boolean;        // New command file path not taken
  namingConventionValid: boolean;   // New name follows conventions
}
```

**All pre-conditions MUST be true** before operation proceeds.

### Post-Conditions

```typescript
interface PostConditions {
  oldCommandRemoved: boolean;       // Old command file deleted
  newCommandExists: boolean;        // New command file created
  newCommandInvokable: boolean;     // New command works when invoked
  oldCommandNotInvokable: boolean;  // Old command returns "not found"
  referencesUpdated: boolean;       // All references point to new name
  testsPass: boolean;               // Test suite passes
  noOrphanedReferences: boolean;    // No references to old name remain
}
```

**All post-conditions MUST be true** for operation to be considered successful.

### Invariants

**During operation**, these properties MUST always hold:

1. **Command Functionality**: Command behavior must not change
2. **Argument Compatibility**: All command arguments must work identically
3. **Content Preservation**: Command file content must not be altered (only filename changes)
4. **Reference Integrity**: All references must be valid (point to existing commands)

## Error Handling

### Error Types

```typescript
enum RenameErrorType {
  // Input validation errors
  INVALID_OLD_NAME = "INVALID_OLD_NAME",
  INVALID_NEW_NAME = "INVALID_NEW_NAME",
  OLD_COMMAND_NOT_FOUND = "OLD_COMMAND_NOT_FOUND",
  NEW_NAME_COLLISION = "NEW_NAME_COLLISION",
  NAMING_CONVENTION_VIOLATION = "NAMING_CONVENTION_VIOLATION",

  // Operation errors
  FILE_RENAME_FAILED = "FILE_RENAME_FAILED",
  REFERENCE_UPDATE_FAILED = "REFERENCE_UPDATE_FAILED",
  PERMISSION_DENIED = "PERMISSION_DENIED",

  // Validation errors
  FUNCTIONALITY_BROKEN = "FUNCTIONALITY_BROKEN",
  TESTS_FAILED = "TESTS_FAILED",
  ORPHANED_REFERENCES = "ORPHANED_REFERENCES"
}

interface RenameError {
  type: RenameErrorType;
  message: string;
  details?: any;
  recoverable: boolean;
}
```

### Rollback Guarantees

On any error during operation:
1. **Rollback file changes**: Restore original command file if modified
2. **Rollback reference updates**: Restore original content in updated files
3. **Report failure**: Return detailed error information
4. **Maintain consistency**: System returns to pre-operation state

**Exception**: If rollback itself fails, system may be in inconsistent state and require manual intervention.

## Reference Update Contract

### Reference Detection

```typescript
interface ReferenceDetectionStrategy {
  searchPatterns: string[];         // Regex patterns for finding references
  fileGlobs: string[];             // File patterns to search
  exclusions: string[];            // Files/directories to exclude
}

const strategy: ReferenceDetectionStrategy = {
  searchPatterns: [
    "/npc\\b",                      // Command invocation
    "npc\\.md",                     // File reference
    "npx tsx src/commands/npc\\.ts" // Script execution
  ],
  fileGlobs: [
    "src/**/*.ts",
    "tests/**/*.ts",
    "specs/**/*.md",
    ".claude/commands/*.md"
  ],
  exclusions: [
    "node_modules/**",
    ".git/**",
    "*.log"
  ]
};
```

### Reference Update Strategy

```typescript
interface ReferenceUpdateRule {
  pattern: RegExp;
  replacement: string;
  contextRequired?: string;  // Only update if context matches
}

const updateRules: ReferenceUpdateRule[] = [
  {
    pattern: /\/npc\b/g,
    replacement: "/dnd-npc",
    contextRequired: undefined  // Update all occurrences
  },
  {
    pattern: /npc\.md/g,
    replacement: "dnd-npc.md",
    contextRequired: undefined
  },
  {
    pattern: /src\/commands\/npc\.ts/g,
    replacement: "src/commands/npc.ts",  // Keep implementation filename
    contextRequired: undefined
  }
];
```

## Testing Contract

### Functional Verification

```typescript
interface FunctionalTest {
  testName: string;
  operation: () => Promise<void>;
  expectedResult: any;
}

const functionalTests: FunctionalTest[] = [
  {
    testName: "Command invocation with new name",
    operation: async () => {
      return executeCommand("/dnd-npc");
    },
    expectedResult: { success: true }
  },
  {
    testName: "Command invocation with old name fails",
    operation: async () => {
      return executeCommand("/npc");
    },
    expectedResult: { error: "Command not found" }
  },
  {
    testName: "Command arguments work identically",
    operation: async () => {
      return executeCommand("/dnd-npc --quick --cr 3");
    },
    expectedResult: { success: true }
  }
];
```

### Test Suite Verification

```typescript
interface TestSuiteVerification {
  command: string;              // Test command to run
  expectedExitCode: number;     // Expected exit code (0 = success)
  timeout: number;              // Max execution time (ms)
}

const verification: TestSuiteVerification = {
  command: "npm test",
  expectedExitCode: 0,
  timeout: 120000  // 2 minutes
};
```

## Performance Contract

### Time Complexity

- **Reference Detection**: O(n * m)
  - n = number of files to search
  - m = average file size
- **Reference Update**: O(r)
  - r = number of references found
- **Validation**: O(t)
  - t = test suite execution time

### Expected Duration

- **Small codebase** (< 100 files): < 5 seconds
- **Medium codebase** (100-1000 files): < 30 seconds
- **Large codebase** (> 1000 files): < 2 minutes

### Resource Constraints

- **Memory**: O(f)
  - f = largest file size being processed
- **Disk I/O**: Sequential file read/write
- **CPU**: Single-threaded operation (for consistency)

## Example Usage

### Successful Rename

```typescript
const input: RenameCommandInput = {
  oldCommandName: "npc",
  oldCommandFile: ".claude/commands/npc.md",
  newCommandName: "dnd-npc",
  newCommandFile: ".claude/commands/dnd-npc.md",
  updateReferences: true,
  validateFunctionality: true,
  reason: "Standardize D&D command naming",
  breakingChange: true
};

const output: RenameCommandOutput = await renameCommand(input);

console.assert(output.success === true);
console.assert(output.oldCommandRemoved === true);
console.assert(output.newCommandCreated === true);
console.assert(output.referencesUpdated === 12);
console.assert(output.functionalityPreserved === true);
console.assert(output.testsPassed === true);
```

### Failed Rename (Name Collision)

```typescript
const input: RenameCommandInput = {
  oldCommandName: "npc",
  oldCommandFile: ".claude/commands/npc.md",
  newCommandName: "dnd-research",  // Already exists!
  newCommandFile: ".claude/commands/dnd-research.md",
  updateReferences: true,
  validateFunctionality: true
};

const output: RenameCommandOutput = await renameCommand(input);

console.assert(output.success === false);
console.assert(output.message.includes("Name collision"));
console.assert(output.affectedFiles.length === 0);  // Rollback occurred
```

## Integration Points

### File System

**Reads**:
- `.claude/commands/{oldCommandName}.md`
- All files matching search patterns

**Writes**:
- `.claude/commands/{newCommandName}.md`
- All files containing references

**Deletes**:
- `.claude/commands/{oldCommandName}.md`

### Command Execution System

**Interaction**: Must invoke renamed command to verify functionality

**Dependency**: Command execution system must recognize new command name

### Test Suite

**Interaction**: Must run test suite to verify no regressions

**Dependency**: Test suite must pass with updated command name

## Security Considerations

### Path Traversal Prevention

- Command names MUST NOT contain `..` or path separators
- Command file paths MUST be within `.claude/commands/` directory
- No symbolic links followed

### File Permission Checks

- Read permission required on old command file
- Write permission required on new command file location
- Write permission required on all files being updated

### Validation of Updates

- All updated files must maintain valid syntax
- No arbitrary code execution during rename
- Changes limited to exact pattern matches

## Related Contracts

- [NPC Command Interface](../../003-npc-slash-command/contracts/npc-command-interface.md) - Original command contract
- [Command Execution Contract](../../001-deterministic-agents/contracts/research-agent.md) - Agent execution patterns

## Version History

- **v1.0** (2025-11-20): Initial contract specification for `/npc` → `/dnd-npc` rename
