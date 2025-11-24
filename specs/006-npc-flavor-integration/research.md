# Research: NPC Flavor Integration

**Feature**: 006-npc-flavor-integration
**Date**: 2025-11-23
**Purpose**: Document research findings and design decisions for integrating flavor generation into /dnd-npc command

## Overview

This document consolidates research findings for five key design questions that emerged during planning. All decisions prioritize user experience, deterministic behavior, and integration with existing systems.

---

## 1. Custom Ability Integration

### Question
How should custom abilities specified via `--abilities` be parsed and validated against D&D 5E rules?

### Decision
**Natural Language Parsing with Zod Validation**

Accept free-form text input and extract structured ability data using pattern matching and Zod schemas for validation.

### Rationale

**User Experience**: Dungeon Masters should express abilities naturally, as they would describe them verbally:
- Good: `"fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage"`
- Bad: `{"name":"Fire Breath","type":"action","range":{"value":30,"unit":"feet","shape":"cone"},...}`

**Pattern Matching Approach**:
1. Split input on commas or semicolons to get individual abilities
2. Extract key patterns:
   - **Range**: `\d+\s*ft` (e.g., "30 ft", "60ft")
   - **Save DC**: `DC\s*\d+\s*(Str|Dex|Con|Int|Wis|Cha)` (e.g., "DC 15 Dex")
   - **Damage**: `\d+d\d+(\s*\+\s*\d+)?` (e.g., "6d6", "2d8+3")
   - **Damage Type**: `(fire|cold|lightning|poison|acid|...)` following damage dice
   - **Area**: `(cone|line|sphere|cube)` for area effects

3. Validate extracted data with Zod:
```typescript
const CustomAbilitySchema = z.object({
  name: z.string().min(1),
  type: z.enum(['action', 'bonus_action', 'reaction', 'trait', 'legendary_action']),
  range: z.object({
    value: z.number().int().min(0),
    unit: z.enum(['feet', 'touch', 'self']),
    shape: z.enum(['cone', 'line', 'sphere', 'cube', 'single_target']).optional()
  }).optional(),
  savingThrow: z.object({
    dc: z.number().int().min(1).max(30),
    ability: z.enum(['str', 'dex', 'con', 'int', 'wis', 'cha'])
  }).optional(),
  damage: z.object({
    dice: z.string().regex(/^\d+d\d+$/),
    bonus: z.number().int().optional(),
    type: z.enum(['slashing', 'piercing', 'bludgeoning', 'fire', 'cold', 'lightning', 'poison', 'acid', 'thunder', 'force', 'necrotic', 'radiant', 'psychic'])
  }).optional(),
  description: z.string() // Full parsed ability description in D&D format
});
```

**Error Handling**:
- If parsing fails, provide specific error: "Could not parse damage dice from 'burns target'. Expected format: '2d6 fire damage'"
- If validation fails, show Zod error with correction hint: "Save DC must be between 1-30 (got: 35)"
- Partial success: warn about unparsed fields but allow generation

### Alternatives Considered

1. **JSON Input** (REJECTED)
   - **Why rejected**: Too technical for target users (DMs, not developers)
   - **Example**: `--abilities '{"name":"Fire Breath","range":{"value":30,...}}'` is hostile UX

2. **Interactive Prompts** (REJECTED)
   - **Why rejected**: Conflicts with `--quick` mode which requires non-interactive execution
   - **Example**: Cannot prompt "What is the save DC?" if running in CI/CD or batch generation

3. **Strict Template Format** (REJECTED)
   - **Why rejected**: Forces users to memorize syntax, reduces flexibility
   - **Example**: Requiring `NAME|RANGE|DC|DAMAGE` format creates cognitive load

### Implementation Notes

**Parser Location**: `src/services/customAbilityIntegrator.ts`

**Key Functions**:
```typescript
export function parseCustomAbilities(input: string): CustomAbility[] {
  const abilities = input.split(/[,;]/).map(s => s.trim());
  return abilities.map(parseAbility).filter(a => a !== null);
}

function parseAbility(text: string): CustomAbility | null {
  // Extract name (text before first comma or descriptor)
  // Extract range (look for \d+ ft patterns)
  // Extract save DC (look for DC \d+ [Ability])
  // Extract damage (look for \d+d\d+ [type])
  // Generate D&D formatted description
  // Validate with Zod schema
}
```

**Testing Strategy**:
- Unit tests for each pattern (range, DC, damage)
- Edge cases: missing fields, ambiguous input, malformed dice notation
- Integration test: full ability string → structured ability → stat block action

---

## 2. Flavor-Mechanics Consistency

### Question
How should the system ensure custom abilities are referenced in flavor text?

### Decision
**Ability-Aware Flavor Generation**

Flavor generator receives custom ability list as explicit input. Tone applicator analyzes abilities and generates appearance/behavior hints that narratively explain mechanical capabilities.

### Rationale

**Coherence Requirement**: NPCs feel "real" when their appearance explains their abilities:
- Fire breath ability → "smoke curls from its nostrils"
- Telepathy → "its eyes seem to pierce through thoughts"
- Regeneration → "wounds close unnaturally fast"

**Implementation Approach**:

1. **Ability Analysis** (in `flavorGenerator.ts`):
```typescript
function analyzeAbilityForFlavor(ability: CustomAbility): FlavorHint {
  // Fire-related abilities
  if (ability.damage?.type === 'fire' || ability.name.toLowerCase().includes('fire')) {
    return { section: 'appearance', hint: 'smoke, embers, heat distortion' };
  }

  // Psychic/telepathic abilities
  if (ability.name.toLowerCase().includes('telepathy') || ability.damage?.type === 'psychic') {
    return { section: 'appearance', hint: 'piercing gaze, glowing eyes' };
  }

  // Grappling/strength abilities
  if (ability.name.toLowerCase().includes('grapple') || ability.name.toLowerCase().includes('crush')) {
    return { section: 'behavior', hint: 'prefers close combat, restrains foes' };
  }
}
```

2. **Tone Application** (modified `tone-applicator.ts`):
- Receive flavor hints from ability analysis
- Weave hints into generated appearance/behavior text
- Respect setting tone while incorporating ability references

3. **Validation** (new `flavor-validator.ts`):
```typescript
export function validateFlavorMechanicsConsistency(
  statBlock: EnemyStatBlock,
  flavorElements: FlavorElements
): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];

  // Check each custom ability is mentioned in flavor
  for (const action of statBlock.actions) {
    if (isCustomAbility(action)) {
      const mentioned =
        flavorElements.appearance?.toLowerCase().includes(action.name.toLowerCase()) ||
        flavorElements.behavior?.toLowerCase().includes(action.name.toLowerCase());

      if (!mentioned) {
        warnings.push({
          severity: 'info',
          message: `Custom ability "${action.name}" not mentioned in flavor text`,
          suggestion: `Consider adding narrative hint in appearance or behavior section`
        });
      }
    }
  }

  return warnings;
}
```

**Non-Blocking Warnings**: Validation produces warnings, not errors. User may intentionally omit flavor mentions for subtle abilities.

### Alternatives Considered

1. **Manual User Review Only** (REJECTED)
   - **Why rejected**: Doesn't scale to batch generation, easy to forget
   - **Benefit rejected**: Would reduce system complexity

2. **AI-Generated Reminders** (REJECTED)
   - **Why rejected**: Verbose output, ruins narrative flow
   - **Example**: "REMINDER: This creature has fire breath" in output is immersion-breaking

3. **Mandatory Flavor Templates** (REJECTED)
   - **Why rejected**: Reduces creative freedom, forces formulaic text
   - **Example**: "This creature has [ability 1], [ability 2], and [ability 3]" is robotic

### Implementation Notes

**Integration Point**: Between stat block generation and markdown formatting

**Flow**:
1. `generateStatBlock()` creates mechanical stats + custom abilities
2. `flavorGenerator.generate()` analyzes abilities → produces flavor hints
3. `toneApplicator.applyTone()` incorporates hints into appearance/behavior
4. `flavorValidator.validate()` checks consistency → produces warnings
5. `markdownFormatter.format()` outputs final NPC with flavor sections

---

## 3. Setting Tone Application

### Question
Should setting tone apply to custom flavor provided via `--flavor` or only auto-generated sections?

### Decision
**Setting Tone Applies Only to Auto-Generated Content**

Custom flavor provided via `--flavor`, `--appearance` parameters is used verbatim without tone transformation.

### Rationale

**User Authority**: When a user provides explicit text, that text is authoritative and should not be modified:

**Example 1 - Respecting User Intent**:
```bash
/dnd-npc --cr 5 --appearance "A cheerful vampire in bright colors" --setting gothic-horror.md
```
Output should preserve "cheerful vampire in bright colors" even though gothic-horror setting would normally darken descriptions.

**Example 2 - Tone Applied to Auto-Generated Only**:
```bash
/dnd-npc --cr 5 --setting gothic-horror.md
# Appearance section is auto-generated with gothic tone
# Behavior section is auto-generated with gothic tone

/dnd-npc --cr 5 --appearance "Custom text" --setting gothic-horror.md
# Appearance section uses "Custom text" verbatim
# Behavior section is auto-generated with gothic tone
```

**Implementation**:
```typescript
export function generateFlavorElements(
  statBlock: EnemyStatBlock,
  customFlavor: CustomFlavorInput | undefined,
  setting: SettingDocument | undefined
): FlavorElements {
  return {
    appearance: customFlavor?.appearance || applyToneToAppearance(statBlock, setting),
    behavior: customFlavor?.behavior || applyToneToBehavior(statBlock, setting),
    personality: customFlavor?.personality || applyToneToPersonality(statBlock, setting)
  };
}
```

**Partial Customization**: User can customize one section while auto-generating others:
```bash
--appearance "Custom appearance"
# Behavior and personality auto-generated with setting tone
```

### Alternatives Considered

1. **Tone Applies to All Text** (REJECTED)
   - **Why rejected**: Violates principle of user control, produces unexpected output
   - **Example**: User writes lighthearted text, gothic tone darkens it → user confusion

2. **Prompt User to Confirm Tone Application** (REJECTED)
   - **Why rejected**: Interrupts workflow, conflicts with `--quick` mode
   - **Example**: "Apply gothic tone to your custom appearance? (y/n)" breaks automation

3. **Separate `--no-tone` Flag** (REJECTED)
   - **Why rejected**: Adds complexity, default should respect user input
   - **Better**: Default behavior respects custom text, no flag needed

### Implementation Notes

**Tone Application Logic**:
- Check if user provided custom text for section
- If yes: use verbatim
- If no: generate with setting tone (or neutral if no setting specified)

**Neutral Tone**: When no `--setting` specified, use Player's Handbook style (factual, balanced, not dramatic)

---

## 4. Regeneration Mechanics

### Question
How should `--regenerate` preserve mechanics while changing flavor?

### Decision
**Metadata-Driven Deterministic Regeneration**

Load existing version's `metadata.json`, extract original generation parameters (party level, CR, template), regenerate stat block deterministically, apply new flavor parameters.

### Rationale

**Deterministic Generation Guarantee**: Existing system ensures identical inputs → identical outputs. Metadata preserves original inputs:

```json
// metadata.json for space-dinosaur v1
{
  "version": 1,
  "createdAt": "2025-11-23T12:00:00.000Z",
  "input": {
    "partySize": 4,
    "partyLevel": 5,
    "difficulty": "medium",
    "templateUsed": "generic-monster"
  },
  "output": {
    "targetCR": 5,
    "actualCR": 5.2,
    "crVariance": 0.2
  }
}
```

**Regeneration Flow**:
1. User runs: `/dnd-npc --regenerate space-dinosaur --flavor "cunning pack hunter"`
2. Load `sources/enemies/space-dinosaur/metadata.json`
3. Extract `input` parameters: `partySize=4, partyLevel=5, difficulty=medium, template=generic-monster`
4. Call `generateStatBlock()` with same parameters → produces identical mechanical stats
5. Apply new flavor: `--flavor "cunning pack hunter"` overrides auto-generated personality
6. Save as `space-dinosaur-v2.md` with updated metadata

**Mechanics Preservation**:
- HP, AC, ability scores, attack bonuses, damage → identical to v1
- Flavor sections (appearance, behavior, personality) → new based on `--flavor`
- CR calculation → same result (deterministic based on mechanical stats)

**`--keep-mechanics` Flag**: Explicit flag for clarity, though behavior is implicit:
```bash
/dnd-npc --regenerate space-dinosaur --keep-mechanics --flavor "new flavor"
# Equivalent to --regenerate (mechanics always preserved)
# Flag serves as documentation/intent marker
```

### Alternatives Considered

1. **Direct Stat Block Copying** (REJECTED)
   - **Why rejected**: Doesn't handle CR recalculation if custom abilities added
   - **Example**: Adding fire breath ability might change CR, stat copy wouldn't reflect this

2. **Manual Parameter Extraction from Markdown** (REJECTED)
   - **Why rejected**: Error-prone, fragile to markdown format changes
   - **Example**: Parsing "Challenge 5 (1,800 XP)" from markdown is brittle

3. **Prompt User for Original Parameters** (REJECTED)
   - **Why rejected**: User burden, conflicts with automation
   - **Example**: "What was the original party level?" defeats purpose of regeneration

### Implementation Notes

**File Structure**:
```
sources/enemies/space-dinosaur/
├── metadata.json              # Tracks all versions
├── space-dinosaur-v1.md       # Original version
├── space-dinosaur-v2.md       # Regenerated with new flavor
├── space-dinosaur-v1-cr.md    # CR documentation v1
└── space-dinosaur-v2-cr.md    # CR documentation v2
```

**Metadata Schema Extension**:
```typescript
interface EnemyMetadata {
  versions: Array<{
    version: number;
    createdAt: string;
    input: {
      partySize: number;
      partyLevel: number;
      difficulty: 'easy' | 'medium' | 'hard' | 'deadly';
      templateUsed?: string;
      customAbilities?: string;  // NEW: Track custom abilities
      customFlavor?: string;     // NEW: Track custom flavor
    };
    output: {
      targetCR: number;
      actualCR: number;
      crVariance: number;
      warningCount: number;
      generationTimeMs: number;
    };
  }>;
  latest: number;
}
```

**Regeneration Algorithm**:
```typescript
export async function regenerateWithNewFlavor(
  slug: string,
  newFlavorParams: CustomFlavorInput
): Promise<GenerateEnemyOutput> {
  // Load metadata
  const metadata = await loadMetadata(slug);
  const latestVersion = metadata.versions[metadata.versions.length - 1];

  // Extract original generation parameters
  const originalInput: GenerateEnemyInput = {
    partyProfile: {
      size: latestVersion.input.partySize,
      averageLevel: latestVersion.input.partyLevel,
      difficulty: latestVersion.input.difficulty
    },
    template: latestVersion.input.templateUsed
      ? await loadTemplate(latestVersion.input.templateUsed)
      : undefined
  };

  // Regenerate with same mechanics
  const statBlock = await generateStatBlock(originalInput);

  // Apply new flavor
  const flavorElements = await generateFlavorElements(
    statBlock,
    newFlavorParams,
    undefined // Setting could be passed via --setting parameter
  );

  // Save as new version
  return await saveEnemy({
    enemy: { ...statBlock, flavor: flavorElements },
    input: {
      ...originalInput.input,
      customFlavor: JSON.stringify(newFlavorParams) // Track for future regenerations
    },
    output: { /* same output tracking */ }
  });
}
```

---

## 5. Performance Optimization

### Question
How to keep flavor generation under 5 second target?

### Decision
**Synchronous Template-Based Generation**

Flavor generation uses pattern matching and template substitution, no external API calls, no AI generation. Runs synchronously in Node.js process.

### Rationale

**Performance Profile**:
- **Tone Application**: Pattern matching on ability names/types (~100ms)
- **Text Substitution**: Replace placeholders in templates (~50ms)
- **Validation**: Check consistency with regex patterns (~100ms)
- **Total**: ~250ms (well under 5 second target)

**No External Dependencies**:
- No AI API calls (OpenAI, Anthropic, etc.)
- No database queries
- No network requests
- Pure computation in memory

**Existing System Reuse**:
The project already has `tone-applicator.ts` which uses this approach:
```typescript
// Existing pattern from tone-applicator.ts
function applyGothicTone(baseDescription: string, mechanics: MonsterMechanics): string {
  let description = baseDescription;

  // Pattern matching and substitution
  if (mechanics.name.toLowerCase().includes('vampire')) {
    description = description.replace(/pale skin/gi, 'corpse-pale flesh');
  }

  return description;
}
```

**Scaling Approach**: If performance becomes an issue (unlikely), optimizations in order of preference:
1. **Memoization**: Cache flavor patterns for repeated ability types
2. **Lazy Generation**: Generate appearance first, behavior/personality on-demand
3. **Parallel Generation**: Generate appearance/behavior/personality concurrently (minimal benefit for 250ms total)

### Alternatives Considered

1. **Caching Flavor Patterns** (REJECTED as premature optimization)
   - **Why rejected**: 250ms is fast enough, caching adds complexity
   - **When to reconsider**: If flavor generation exceeds 2 seconds

2. **Parallel Flavor Section Generation** (REJECTED)
   - **Why rejected**: Overhead of spawning threads/workers exceeds benefit for 250ms task
   - **Calculation**: Thread spawn ~50ms, 3 threads in parallel = 50ms overhead + 100ms execution = 150ms vs. 250ms sequential (marginal gain)

3. **AI-Generated Flavor** (REJECTED)
   - **Why rejected**: Adds 1-5 second API latency, costs money, non-deterministic
   - **Tradeoff**: Richer flavor but violates determinism principle and performance budget

### Implementation Notes

**Performance Testing**:
```typescript
// tests/unit/flavorGenerator.test.ts
describe('Performance', () => {
  it('should generate flavor in under 5 seconds', async () => {
    const start = Date.now();
    const flavor = await flavorGenerator.generate(statBlock, customAbilities, setting);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(5000);
  });

  it('should generate flavor in under 1 second (target)', async () => {
    // Aspirational target
    const start = Date.now();
    const flavor = await flavorGenerator.generate(statBlock, customAbilities, setting);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(1000);
  });
});
```

**Benchmarking**:
- Measure flavor generation time in integration tests
- Log timing metrics in metadata for monitoring
- Alert if flavor generation exceeds 2 seconds (early warning before 5 second budget exhausted)

---

## Technology Best Practices

### TypeScript Type Safety

**Discriminated Unions for Ability Types**:
```typescript
type CustomAbility =
  | { type: 'action'; name: string; description: string; damage?: Damage }
  | { type: 'bonus_action'; name: string; description: string }
  | { type: 'reaction'; name: string; trigger: string; description: string }
  | { type: 'trait'; name: string; description: string }
  | { type: 'legendary_action'; name: string; cost: number; description: string };

// Type-safe handling
function formatAbility(ability: CustomAbility): string {
  switch (ability.type) {
    case 'action':
      return `**${ability.name}.** *Melee Weapon Attack:* ${ability.description}`;
    case 'legendary_action':
      return `**${ability.name} (Costs ${ability.cost} Actions).** ${ability.description}`;
    // TypeScript ensures all cases handled
  }
}
```

**Zod for Runtime Validation**:
```typescript
import { z } from 'zod';

const FlavorElementsSchema = z.object({
  appearance: z.string().optional(),
  behavior: z.string().optional(),
  personality: z.string().optional()
});

// Parse and validate at runtime
export function parseFlavorInput(input: unknown): FlavorElements {
  return FlavorElementsSchema.parse(input);
}
```

**Strict Null Checks**:
```typescript
// Enable in tsconfig.json
{
  "compilerOptions": {
    "strictNullChecks": true
  }
}

// Forces explicit handling of optional parameters
function generateFlavor(
  statBlock: EnemyStatBlock,
  customFlavor?: CustomFlavorInput, // Explicitly optional
  setting?: SettingDocument         // Explicitly optional
): FlavorElements {
  // TypeScript enforces null checks
  const appearance = customFlavor?.appearance ?? generateDefaultAppearance(statBlock);
  return { appearance };
}
```

### File System Operations

**Continue Using proper-lockfile**:
```typescript
import { lock, unlock } from 'proper-lockfile';

async function saveEnemyWithLock(slug: string, content: string): Promise<void> {
  const filePath = `sources/enemies/${slug}/metadata.json`;
  const release = await lock(filePath, { retries: 5 });

  try {
    await writeFile(filePath, content);
  } finally {
    await release();
  }
}
```

**Validate File Exists Before Regeneration**:
```typescript
import { access } from 'fs/promises';

async function validateRegenerationTarget(slug: string): Promise<void> {
  const metadataPath = `sources/enemies/${slug}/metadata.json`;

  try {
    await access(metadataPath);
  } catch {
    throw new Error(
      `Cannot regenerate '${slug}': NPC not found. ` +
      `Did you mean to create a new NPC? Run without --regenerate flag.`
    );
  }
}
```

### Error Handling

**Clear Error Messages**:
```typescript
class CustomAbilityParseError extends Error {
  constructor(
    public readonly input: string,
    public readonly reason: string,
    public readonly suggestion: string
  ) {
    super(`Failed to parse custom ability: ${reason}`);
    this.name = 'CustomAbilityParseError';
  }
}

// Usage
throw new CustomAbilityParseError(
  input: "burns target",
  reason: "Could not extract damage dice",
  suggestion: "Expected format: '2d6 fire damage'. Example: 'fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage'"
);
```

**Non-Blocking Validation Warnings**:
```typescript
interface ValidationWarning {
  severity: 'info' | 'warning' | 'error';
  category: 'flavor-mechanics-mismatch' | 'cr-variance' | 'ability-format';
  message: string;
  suggestion?: string;
}

// Display warnings but don't block generation
const warnings = validateFlavorMechanicsConsistency(statBlock, flavorElements);
for (const warning of warnings) {
  console.warn(`[${warning.severity.toUpperCase()}] ${warning.message}`);
  if (warning.suggestion) {
    console.warn(`  Suggestion: ${warning.suggestion}`);
  }
}
```

### Testing Strategy

**Unit Tests for Custom Ability Parsing**:
```typescript
describe('CustomAbilityIntegrator.parse', () => {
  it('should parse fire breath ability', () => {
    const input = "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage";
    const abilities = parseCustomAbilities(input);

    expect(abilities).toHaveLength(1);
    expect(abilities[0].name).toBe('Fire Breath');
    expect(abilities[0].range).toEqual({ value: 30, unit: 'feet', shape: 'cone' });
    expect(abilities[0].savingThrow).toEqual({ dc: 15, ability: 'dex' });
    expect(abilities[0].damage).toEqual({ dice: '6d6', type: 'fire' });
  });

  it('should handle malformed damage dice', () => {
    const input = "weird attack, 3d fire damage"; // Invalid: missing die size
    expect(() => parseCustomAbilities(input)).toThrow(CustomAbilityParseError);
  });
});
```

**Integration Tests for Full NPC Generation**:
```typescript
describe('NPC Generation with Flavor', () => {
  it('should generate NPC with custom abilities and flavor', async () => {
    const result = await generateNPC({
      cr: 5,
      abilities: "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage",
      appearance: "A red-scaled dragon",
      setting: "gothic-horror"
    });

    // Verify mechanics include custom ability
    expect(result.statBlock.actions).toContainEqual(
      expect.objectContaining({ name: 'Fire Breath' })
    );

    // Verify flavor references ability
    expect(result.flavor.appearance).toContain('smoke');
    expect(result.flavor.behavior).toContain('fire');
  });
});
```

**Snapshot Tests for Markdown Output**:
```typescript
describe('Markdown Output Format', () => {
  it('should match expected format', async () => {
    const result = await generateNPC({ cr: 5 });
    const markdown = formatMarkdown(result.statBlock, result.flavor);

    expect(markdown).toMatchSnapshot();
  });
});
```

---

## Summary

All five research questions have been resolved with clear decisions, rationales, and implementation guidance:

1. **Custom Ability Integration**: Natural language parsing with Zod validation
2. **Flavor-Mechanics Consistency**: Ability-aware flavor generation with validation warnings
3. **Setting Tone Application**: Tone applies only to auto-generated content, not user-provided text
4. **Regeneration Mechanics**: Metadata-driven deterministic regeneration preserving mechanics
5. **Performance Optimization**: Synchronous template-based generation (target: 250ms, budget: 5000ms)

All decisions align with project constitution principles:
- Source Truth Authority: Uses existing sources, no new external dependencies
- Deterministic Subagent Orchestration: Clear input/output contracts
- Hook-Enforced Quality Gates: Validation warnings for flavor-mechanics consistency
- Template-Driven Content Structure: Extends existing NPC markdown template
- Single-Responsibility Agents: Flavor generation as composable pipeline step

Ready to proceed to Phase 1 (data models and contracts).
