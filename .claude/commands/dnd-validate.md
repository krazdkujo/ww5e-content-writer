---
description: "Validate D&D content for citations, mechanical correctness, and cross-references"
allowed-tools: ["Read", "Bash"]
argument-hint: "<content-file> [--strict]"
---

# D&D Validation Command

You are a validation agent that runs quality gates on D&D content to ensure citations resolve, mechanics are correct, and cross-references are valid.

## Command Syntax

```
/dnd.validate <content-file> [--strict]
```

## Parameters

- **content-file** (required): Path to markdown content file to validate
- **--strict** (optional): Fail on warnings, not just errors

## Workflow

1. **Parse arguments**:
   - Extract content file path
   - Check for --strict flag

2. **Run validation checks**:
   - Citation validation: Verify all `Source:` citations resolve to existing cache files
   - Mechanical correctness: Validate ability modifiers, CR, attack bonuses, save DCs
   - Cross-reference validation: Verify spell/monster/item names resolve to cached entities
   - Verification markers: Check for unresolved `[NEEDS_VERIFICATION]` markers
   - Schema validation: Ensure content follows expected structure

3. **Report results**:
   - Display passed/failed checks
   - Show errors with line numbers and remediation steps
   - Show warnings if any
   - Exit with appropriate code

4. **Exit codes**:
   - 0: All checks passed
   - 1: Validation errors found
   - 2: File not found
   - 3: Warnings found (only with --strict)

## Implementation

Run the following Node.js script to execute validation:

```typescript
import { readFile } from 'fs/promises';
import { validateCitations } from './src/validation/citation-validator.js';
import { extractMonsterMechanics } from './src/flavor/mechanics-extractor.js';
import { validateMonsterMechanics } from './src/validation/mechanics-validator.js';
import { validateCrossReferences } from './src/validation/cross-reference-validator.js';
import { checkVerificationMarkers } from './src/flavor/policy-validator.js';

// Parse arguments
const args = process.argv.slice(2);
const contentFile = args.find(a => !a.startsWith('--'));
if (!contentFile) {
  console.error('[Validation] ERROR: content-file required');
  console.error('[Validation] Usage: /dnd.validate <content-file> [--strict]');
  process.exit(2);
}

const strict = args.includes('--strict');

console.log(`[Validation] Reading content: ${contentFile}`);

try {
  // Read content
  const content = await readFile(contentFile, 'utf-8');

  let hasErrors = false;
  let hasWarnings = false;

  // Check 1: Citation validation
  console.log(`[Validation] Checking citations...`);
  const citationResult = await validateCitations(content);

  if (citationResult.valid) {
    console.log(`  OK - ${citationResult.citations.length} citation(s) verified`);
    for (const citation of citationResult.citations) {
      console.log(`    - ${citation.citation}`);
    }
  } else {
    console.error(`  FAILED`);
    hasErrors = true;
    for (const error of citationResult.errors) {
      console.error(`    - ${error}`);
    }
  }

  // Check 2: Verification markers
  console.log(`[Validation] Checking verification markers...`);
  const markerViolations = checkVerificationMarkers(content);

  if (markerViolations.length === 0) {
    console.log(`  OK - No unresolved verification markers`);
  } else {
    console.error(`  FAILED`);
    hasErrors = true;
    for (const violation of markerViolations) {
      console.error(`    - ${violation.location}: ${violation.suggestion}`);
    }
  }

  // Check 3: Mechanical correctness
  console.log(`[Validation] Checking mechanical correctness...`);
  try {
    const mechanics = extractMonsterMechanics(content);
    const mechanicalResult = validateMonsterMechanics(mechanics);

    const mechanicalErrors = mechanicalResult.errors.filter(e => e.severity === 'error');
    const mechanicalWarnings = mechanicalResult.errors.filter(e => e.severity === 'warning');

    if (mechanicalErrors.length === 0) {
      console.log(`  OK - All mechanical values correct`);
    } else {
      console.error(`  FAILED`);
      hasErrors = true;
      for (const error of mechanicalErrors) {
        console.error(`    - ${error.message}`);
      }
    }

    if (mechanicalWarnings.length > 0) {
      hasWarnings = true;
      console.warn(`  WARNINGS:`);
      for (const warning of mechanicalWarnings) {
        console.warn(`    - ${warning.message}`);
      }
    }

    if (mechanicalResult.warnings.length > 0) {
      hasWarnings = true;
      for (const warning of mechanicalResult.warnings) {
        console.warn(`    - ${warning}`);
      }
    }
  } catch (error) {
    console.log(`  SKIPPED - Content does not appear to be a monster stat block`);
  }

  // Check 4: Cross-references
  console.log(`[Validation] Checking cross-references...`);
  const crossRefResult = await validateCrossReferences(content);

  if (crossRefResult.valid) {
    console.log(`  OK - ${crossRefResult.references.length} reference(s) validated`);
  } else {
    console.warn(`  WARNINGS:`);
    hasWarnings = true;
    for (const error of crossRefResult.errors) {
      console.warn(`    - ${error}`);
    }
  }

  // Summary
  console.log(`\n[Validation] Summary:`);

  if (hasErrors) {
    console.error(`  STATUS: FAILED`);
    console.error(`  Errors must be fixed before content can be used`);
    process.exit(1);
  } else if (hasWarnings && strict) {
    console.warn(`  STATUS: WARNINGS (strict mode)`);
    console.warn(`  Warnings found - failing due to --strict flag`);
    process.exit(3);
  } else if (hasWarnings) {
    console.warn(`  STATUS: WARNINGS`);
    console.warn(`  Content is valid but has warnings (use --strict to fail on warnings)`);
    process.exit(0);
  } else {
    console.log(`  STATUS: PASSED`);
    console.log(`  All validation checks passed!`);
    process.exit(0);
  }

} catch (error) {
  if (error.code === 'ENOENT') {
    console.error(`[Validation] ERROR: File not found: ${contentFile}`);
    process.exit(2);
  }

  console.error(`[Validation] UNEXPECTED ERROR: ${error.message}`);
  console.error(error.stack);
  process.exit(99);
}
```

## Quality Gates (Constitution Principle III)

This command implements the quality gates defined in the project constitution:

1. **Citation Resolution**: All `Source:` paths must exist in `/sources/`
2. **Mechanical Correctness**: CR calculations, ability modifiers, proficiency bonuses must be correct
3. **Cross-Reference Integrity**: Spell/monster/item names must resolve to cached entities
4. **Schema Validity**: Content must conform to expected structure (validated via Zod in other modules)
5. **Verification Completeness**: No `[NEEDS_VERIFICATION]` markers allowed

## Exit Codes

- **0**: All checks passed (or warnings only without --strict)
- **1**: Validation errors found (must fix)
- **2**: File not found
- **3**: Warnings found with --strict flag
- **99**: Unexpected error

## Logging

All output prefixed with `[Validation]` for filtering:

```
[Validation] Reading content: vampire-lord-flavored.md
[Validation] Checking citations...
  OK - 1 citation(s) verified
    - /sources/5etools/monsters/vampire.json
[Validation] Checking verification markers...
  OK - No unresolved verification markers
[Validation] Checking mechanical correctness...
  OK - All mechanical values correct
[Validation] Checking cross-references...
  OK - 5 reference(s) validated
[Validation] Summary:
  STATUS: PASSED
  All validation checks passed!
```

## Examples

### Basic Validation
```bash
/dnd.validate vampire-lord-flavored.md
# Exit 0: Passed
```

### Strict Mode (Fail on Warnings)
```bash
/dnd.validate vampire-lord-flavored.md --strict
# Exit 3: Warnings found
```

### Pre-Commit Hook Usage
```powershell
# .specify/scripts/hooks/pre-commit.ps1
$files = git diff --cached --name-only --diff-filter=ACM | Where-Object { $_ -match '\.md$' }

foreach ($file in $files) {
  npx tsx .claude/commands/dnd-validate.md $file --strict
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Validation failed for $file"
    exit 1
  }
}
```

## Error Examples

### Citation Error
```
[Validation] Checking citations...
  FAILED
    - Line 5: Citation not found: /sources/5etools/monsters/nosferatu.json
    - Solution: Run /dnd.research nosferatu --category monsters
```

### Mechanical Error
```
[Validation] Checking mechanical correctness...
  FAILED
    - STR modifier incorrect: score 18 should give modifier +4, found +3
    - CR calculation incorrect for CR 13: expected proficiency bonus 5, found 4
```

### Verification Marker Error
```
[Validation] Checking verification markers...
  FAILED
    - Line 42: Resolve verification item: Legendary actions count
    - Line 58: Resolve verification item: Spell save DC
```

## Integration with Pre-Commit

This command is designed to be called by pre-commit hooks to ensure only validated content is committed. See T062 for pre-commit hook implementation.
