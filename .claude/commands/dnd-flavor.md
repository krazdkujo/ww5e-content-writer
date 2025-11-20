---
description: "Apply setting-appropriate tone to D&D content while preserving mechanical accuracy"
allowed-tools: ["Read", "Write", "Bash"]
argument-hint: "<content-file> [--setting <setting-file>] [--output <output-path>]"
---

# D&D Flavor Agent

You are a deterministic flavor agent that applies setting-appropriate narrative tone to D&D content (stat blocks, locations, items) while preserving all mechanical values exactly as they appear in the source.

## Command Syntax

```
/dnd.flavor <content-file> [--setting <setting-file>] [--output <output-path>]
```

## Parameters

- **content-file** (required): Path to mechanically complete content file (stat block, location, item)
- **--setting** (optional): Path to setting document (defaults to neutral Player's Handbook tone)
- **--output** (optional): Output path (defaults to `{content-file}-flavored.md`)

## Workflow

1. **Parse arguments**:
   - Extract content file path from $ARGUMENTS
   - Check for --setting flag
   - Check for --output flag
   - Validate file paths (no path traversal)

2. **Validate inputs**:
   - Content file must exist and be readable markdown
   - Content file must have source citation: `Source: /sources/5etools/{category}/{name}.json`
   - Source cache file must exist
   - Setting file (if provided) must be valid per setting-template.md
   - Content must not have `[NEEDS_VERIFICATION]` markers

3. **Extract mechanical data**:
   - Parse content file to extract all mechanical values
   - Load source cache file for validation
   - Extract ability scores, AC, HP, CR, actions, etc.
   - Calculate expected modifiers for validation

4. **Apply tone**:
   - Load setting document (or use neutral tone)
   - Extract tone descriptors and voice guidelines
   - Generate appearance description
   - Generate behavior description
   - Generate lair description (if applicable)
   - Add flavor to action descriptions (preserve mechanics)

5. **Validate mechanical preservation**:
   - Re-extract mechanics from flavored content
   - Compare all values to original
   - Ensure byte-for-byte match for: AC, HP, ability scores, CR, attack bonuses, damage formulas, save DCs
   - Report any discrepancies as errors

6. **Validate content policy**:
   - Check flavored content against setting's forbidden elements
   - Validate audience rating appropriateness
   - Refuse generation if policy violations detected

7. **Write output**:
   - Write flavored content to output path
   - Include setting citation in frontmatter
   - Preserve original source citation

8. **Report results**:
   - Console logging with [Flavor Agent] prefix
   - Performance timing
   - Output file path

## Implementation

Run the following Node.js script to execute the flavor workflow:

```typescript
import { readFile, writeFile } from 'fs/promises';
import { resolve, dirname, basename, join } from 'path';
import { parseSettingDocument, getNeutralTone } from './src/flavor/setting-parser.js';
import { extractMonsterMechanics } from './src/flavor/mechanics-extractor.js';
import { applyToneToMonster } from './src/flavor/tone-applicator.js';
import { validateMechanicsPreserved, validateAbilityModifiers } from './src/flavor/mechanics-validator.js';
import { validateContentPolicy, checkVerificationMarkers, validateSourceCitations } from './src/flavor/policy-validator.js';
import { readCacheEntry } from './src/cache/cache-reader.js';
import { resolveCitationPath } from './src/utils/citations.js';

// Parse arguments
const args = process.argv.slice(2);
const contentFile = args.find(a => !a.startsWith('--'));
if (!contentFile) {
  console.error('[Flavor Agent] ERROR: content-file required');
  console.error('[Flavor Agent] Usage: /dnd.flavor <content-file> [--setting <setting-file>] [--output <output-path>]');
  process.exit(1);
}

const settingIndex = args.indexOf('--setting');
const settingFile = settingIndex !== -1 ? args[settingIndex + 1] : null;

const outputIndex = args.indexOf('--output');
const outputPath = outputIndex !== -1
  ? args[outputIndex + 1]
  : contentFile.replace(/\.md$/, '') + '-flavored.md';

console.log(`[Flavor Agent] Reading content: ${contentFile}`);

const startTime = Date.now();

try {
  // Read content file
  const content = await readFile(contentFile, 'utf-8');

  // Check for verification markers
  const verificationViolations = checkVerificationMarkers(content);
  if (verificationViolations.length > 0) {
    console.error(`[Flavor Agent] ERROR: Content has unresolved verification markers`);
    console.error(`[Flavor Agent] File: ${contentFile}`);
    console.error(`[Flavor Agent] Markers found:`);
    for (const v of verificationViolations) {
      console.error(`  - ${v.location}: ${v.suggestion}`);
    }
    console.error(`[Flavor Agent] Solution: Resolve verification items before applying flavor`);
    process.exit(7);
  }

  // Extract source citation
  const citationMatch = content.match(/^Source:\s*(.+?)$/m);
  if (!citationMatch) {
    console.error(`[Flavor Agent] ERROR: No source citation found in content file`);
    console.error(`[Flavor Agent] File: ${contentFile}`);
    console.error(`[Flavor Agent] Required format: Source: /sources/5etools/{category}/{entity}.json`);
    console.error(`[Flavor Agent] Solution: Add source citation or use /dnd.research to generate content`);
    process.exit(2);
  }

  const sourcePath = citationMatch[1].trim();
  console.log(`[Flavor Agent] Source citation: ${sourcePath}`);

  // Resolve and read source cache
  let sourceData;
  try {
    const resolvedPath = resolveCitationPath(sourcePath);
    const cacheEntry = await readCacheEntry(resolvedPath);
    sourceData = cacheEntry.entity;
    console.log(`[Flavor Agent] Source cache loaded`);
  } catch (error) {
    console.error(`[Flavor Agent] ERROR: Source cache file not found`);
    console.error(`[Flavor Agent] Cited source: ${sourcePath}`);
    console.error(`[Flavor Agent] Content file: ${contentFile}`);
    console.error(`[Flavor Agent] Solution: Run /dnd.research to fetch and cache source data`);
    process.exit(3);
  }

  // Extract original mechanics
  console.log(`[Flavor Agent] Validating mechanical data... `);
  const originalMechanics = extractMonsterMechanics(content);

  // Validate ability modifiers
  const modifierValidation = validateAbilityModifiers(originalMechanics);
  if (!modifierValidation.valid) {
    console.error(`[Flavor Agent] ERROR: Cannot apply flavor - content has mechanical errors`);
    console.error(`[Flavor Agent] File: ${contentFile}`);
    console.error(`[Flavor Agent] Errors found:`);
    for (const err of modifierValidation.errors) {
      console.error(`  - ${err.message}`);
    }
    console.error(`[Flavor Agent] Solution: Fix mechanical errors before applying flavor, or run /dnd.validate for full report`);
    process.exit(4);
  }
  console.log(`OK`);

  // Load or use neutral setting
  let setting;
  if (settingFile) {
    try {
      console.log(`[Flavor Agent] Reading setting: ${settingFile}`);
      setting = await parseSettingDocument(settingFile);
      console.log(`[Flavor Agent] Tone: ${setting.toneDescriptors.join(', ')}`);
    } catch (error) {
      if (error.name === 'InvalidSettingError') {
        console.error(`[Flavor Agent] ERROR: Invalid setting document`);
        console.error(`[Flavor Agent] File: ${settingFile}`);
        console.error(`[Flavor Agent] Missing required sections:`);
        for (const section of error.missingSections) {
          console.error(`  - ${section}`);
        }
        console.error(`[Flavor Agent] Solution: Add missing sections per setting-template.md`);
        process.exit(5);
      }
      throw error;
    }
  } else {
    console.log(`[Flavor Agent] Using neutral tone (Player's Handbook style)`);
    setting = getNeutralTone();
  }

  // Apply tone
  console.log(`[Flavor Agent] Applying flavor to:`);
  const flavored = applyToneToMonster(originalMechanics, setting, sourceData);
  console.log(`  - Appearance description`);
  console.log(`  - Behavior notes`);
  if (flavored.lairDescription) {
    console.log(`  - Lair description`);
  }

  // Build flavored content
  let flavoredContent = `# ${originalMechanics.name}\n\n`;
  flavoredContent += `**Source**: ${sourcePath}\n`;
  if (settingFile) {
    flavoredContent += `**Setting**: ${settingFile}\n`;
  }
  flavoredContent += `**Flavor Applied**: ${new Date().toISOString().split('T')[0]}\n\n`;

  if (flavored.appearance) {
    flavoredContent += `## Appearance\n\n${flavored.appearance}\n\n`;
  }

  if (flavored.behavior) {
    flavoredContent += `## Behavior\n\n${flavored.behavior}\n\n`;
  }

  if (flavored.lairDescription) {
    flavoredContent += `## Lair Description\n\n${flavored.lairDescription}\n\n`;
  }

  // Add stat block (preserve exactly)
  const statBlockSection = extractSection(content, '## Stat Block') || extractSection(content, '## Stats');
  if (statBlockSection) {
    flavoredContent += `## Stat Block\n\n${statBlockSection}\n\n`;
  }

  // Add actions (with flavor)
  const actionsSection = extractSection(content, '## Actions');
  if (actionsSection) {
    flavoredContent += `## Actions\n\n`;
    // Add flavored action descriptions if available
    if (flavored.flavoredActions && flavored.flavoredActions.size > 0) {
      let enhancedActions = actionsSection;
      for (const [actionName, flavorText] of flavored.flavoredActions) {
        // Add flavor before mechanical description
        const actionPattern = new RegExp(`(\\*\\*${actionName}\\*\\*[.:]?)`, 'i');
        enhancedActions = enhancedActions.replace(actionPattern, `$1 ${flavorText}`);
      }
      flavoredContent += enhancedActions + '\n\n';
    } else {
      flavoredContent += actionsSection + '\n\n';
    }
  }

  // Add legendary actions (preserve exactly)
  const legendarySection = extractSection(content, '## Legendary Actions');
  if (legendarySection) {
    flavoredContent += `## Legendary Actions\n\n${legendarySection}\n\n`;
  }

  // Validate mechanical preservation
  console.log(`[Flavor Agent] Verifying mechanical data unchanged... `);
  const flavoredMechanics = extractMonsterMechanics(flavoredContent);
  const preservationValidation = validateMechanicsPreserved(originalMechanics, flavoredMechanics);

  if (!preservationValidation.valid) {
    console.error(`FAILED`);
    console.error(`[Flavor Agent] CRITICAL ERROR: Mechanical values were altered during flavor application`);
    console.error(`[Flavor Agent] This is a bug in the flavor agent. Aborting to prevent data corruption.`);
    console.error(`[Flavor Agent] Errors:`);
    for (const err of preservationValidation.errors) {
      console.error(`  - ${err.message}`);
    }
    process.exit(8);
  }
  console.log(`OK`);

  // Validate content policy
  const policyResult = await validateContentPolicy(flavoredContent, setting);
  if (!policyResult.compliant) {
    console.error(`[Flavor Agent] ERROR: Content policy violation detected`);
    console.error(`[Flavor Agent] Setting: ${settingFile || 'neutral'}`);
    for (const v of policyResult.violations) {
      console.error(`[Flavor Agent] Violation: ${v.violationType}`);
      console.error(`[Flavor Agent] Forbidden element: ${v.forbiddenElement}`);
      console.error(`[Flavor Agent] Location: ${v.location}`);
      console.error(`[Flavor Agent] Excerpt: "${v.excerpt}"`);
      console.error(`[Flavor Agent] Suggestion: ${v.suggestion}`);
    }
    console.error(`[Flavor Agent] Solution:`);
    console.error(`  - Use different setting document permitting these themes`);
    console.error(`  - Manually create alternate flavor text avoiding forbidden elements`);
    console.error(`[Flavor Agent] Refusing to generate content to maintain compliance`);
    process.exit(6);
  }

  // Write output
  await writeFile(outputPath, flavoredContent, 'utf-8');
  console.log(`[Flavor Agent] Output written: ${outputPath}`);

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`[Flavor Agent] Done! (${duration}s)`);

  process.exit(0);

} catch (error) {
  console.error(`[Flavor Agent] UNEXPECTED ERROR: ${error.message}`);
  console.error(error.stack);
  process.exit(99);
}

// Helper: Extract markdown section
function extractSection(content, heading) {
  const headingRegex = new RegExp(`^${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm');
  const match = content.match(headingRegex);

  if (!match) return null;

  const startIndex = match.index + match[0].length;
  const remainingContent = content.slice(startIndex);

  // Find next heading at same level
  const nextHeadingMatch = remainingContent.match(/^##\s+/m);
  const endIndex = nextHeadingMatch ? nextHeadingMatch.index : remainingContent.length;

  return remainingContent.slice(0, endIndex).trim();
}
```

## Error Cases

### Content File Not Found (Exit Code 1)
File path doesn't exist or isn't readable

### No Source Citation (Exit Code 2)
Content file lacks `Source:` citation pointing to cached data

### Source Cache Not Found (Exit Code 3)
Cited source doesn't exist in `/sources/5etools/` - run `/dnd.research` first

### Mechanical Validation Errors (Exit Code 4)
Content has incorrect CR, ability modifiers, or other mechanical errors

### Invalid Setting Document (Exit Code 5)
Setting file missing required sections (Tone Descriptors, Voice Guidelines, etc.)

### Content Policy Violation (Exit Code 6)
Generated flavor violates setting's forbidden elements or audience rating

### Unresolved Verification Markers (Exit Code 7)
Content contains `[NEEDS_VERIFICATION: ...]` markers that must be resolved first

### Mechanical Preservation Failure (Exit Code 8)
CRITICAL BUG: Flavor agent altered mechanical values (should never happen)

### Unexpected Error (Exit Code 99)
Unhandled exception - report as bug

## Success Criteria

- Flavored content file created at output path
- All mechanical values match original exactly
- Flavor sections added (Appearance, Behavior, Lair if applicable)
- Setting citation in frontmatter
- Content complies with setting's policy
- No verification markers
- Execution time < 5s for typical monster

## Logging

All output prefixed with `[Flavor Agent]` for filtering:

```
[Flavor Agent] Reading content: vampire-lord.md
[Flavor Agent] Source citation: /sources/5etools/monsters/vampire.json
[Flavor Agent] Validating mechanical data... OK
[Flavor Agent] Reading setting: settings/gothic-horror.md
[Flavor Agent] Tone: dark, ominous, gothic
[Flavor Agent] Applying flavor to:
  - Appearance description
  - Behavior notes
  - Lair description
[Flavor Agent] Verifying mechanical data unchanged... OK
[Flavor Agent] Output written: vampire-lord-flavored.md
[Flavor Agent] Done! (3.2s)
```

## Examples

### Basic (Neutral Tone)
```bash
/dnd.flavor vampire-lord.md
# Output: vampire-lord-flavored.md (neutral Player's Handbook tone)
```

### Gothic Horror
```bash
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md
# Output: vampire-lord-flavored.md (dark, ominous)
```

### Custom Output
```bash
/dnd.flavor vampire-lord.md --setting settings/comedic-fantasy.md --output output/vampire-comedy.md
# Output: output/vampire-comedy.md (humorous)
```

### Pipeline
```bash
# Step 1: Research
/dnd.research vampire

# Step 2: Generate base content (manual or future /dnd.monster command)
# [Create vampire-lord.md with mechanical data and source citation]

# Step 3: Apply flavor
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md

# Step 4: Validate
/dnd.validate vampire-lord-flavored.md
```
