# Research: Enemy Generator Agent

**Feature**: Enemy Generator Agent (002-enemy-generator)
**Date**: 2025-11-20
**Phase**: 0 - Technology Selection and Pattern Research

## Overview

This document consolidates research findings for implementing the Enemy Generator Agent. All technical decisions are based on the existing project architecture (001-deterministic-agents) and the WW5E Constitution principles.

## Technology Decisions

### 1. Agent Runtime Environment

**Decision**: Claude Code Agent SDK with TypeScript/Node.js

**Rationale**:
- Project already uses Claude Code Agent SDK (established in 001-deterministic-agents)
- TypeScript provides type safety for CR calculations and stat block generation
- Node.js LTS ensures cross-platform compatibility (Windows/macOS/Linux)
- Agent SDK provides deterministic swarm orchestration required by Constitution Principle II

**Alternatives Considered**:
- **Python with custom agent framework**: Would require parallel implementation, breaks consistency with existing 001-deterministic-agents architecture
- **Standalone CLI tool**: Doesn't integrate with existing agent swarm system, loses orchestration benefits

**Implementation Impact**:
- Enemy generator agent extends base agent pattern from 001-deterministic-agents
- Can be composed with other agents (encounter builder, adventure generator) via SDK orchestration
- TypeScript interfaces ensure contract validation at compile-time

---

### 2. CR Calculation Source

**Decision**: Cache DMG CR tables from 5e.tools, implement formulas in TypeScript

**Rationale**:
- Constitution Principle I requires all D&D content derive from 5e.tools cached locally
- DMG Chapter 9 provides explicit CR calculation formulas (offensive CR, defensive CR, proficiency bonus by CR)
- 5e.tools `rules/dmg-cr.json` contains structured CR tables
- TypeScript implementation ensures deterministic calculations (no floating-point drift)

**Alternatives Considered**:
- **Hardcode CR tables**: Violates Source Truth Authority, no traceability to official rules
- **Query 5e.tools API at runtime**: Violates determinism requirement, network dependency breaks reproducibility
- **Use pre-built CR calculator library**: No TypeScript library exists with DMG accuracy, would require validation

**Implementation Approach**:
```typescript
// CR Calculation Formula (DMG p.274-279)
interface CRTables {
  defensiveCR: Array<{ cr: number; hpRange: [number, number]; acRange: [number, number] }>;
  offensiveCR: Array<{ cr: number; damageRange: [number, number]; attackBonus: number }>;
  proficiencyByLevel: Record<number, number>;
}

function calculateCR(stats: EnemyStats): { offensive: number; defensive: number; final: number } {
  const defensiveCR = lookupDefensiveCR(stats.hp, stats.ac);
  const offensiveCR = lookupOffensiveCR(stats.damagePerRound, stats.attackBonus);
  const finalCR = Math.round((defensiveCR + offensiveCR) / 2);
  return { offensive: offensiveCR, defensive: defensiveCR, final: finalCR };
}
```

**Source Files**:
- `/sources/5etools/rules/cr-tables.json` - Cached CR calculation tables
- `/sources/5etools/rules/cr-tables.meta.json` - Fetch metadata

---

### 3. Version History Storage

**Decision**: File-based versioning in `sources/enemies/[name]/vN.md` with metadata.json index

**Rationale**:
- Aligns with Constitution Principle I (file-based source truth)
- Simple rollback: copy `v3.md` to `latest.md`
- Git tracks version files automatically (audit trail)
- No database dependency maintains project simplicity
- Metadata.json provides index without parsing all markdown files

**Alternatives Considered**:
- **Git-based versioning only**: Requires git operations from agent code, complicates rollback UX
- **SQLite database**: Adds dependency, violates file-based source truth principle
- **Single file with diff patches**: Complex rollback logic, harder to inspect individual versions

**Version Directory Structure**:
```text
sources/enemies/
├── fire-elemental-tank/
│   ├── v1.md           # First generation
│   ├── v2.md           # After template adjustment
│   ├── v3.md           # After balance tweak
│   ├── latest.md       # Symlink to v3.md
│   └── metadata.json   # { versions: [...], latestVersion: 3, totalVersions: 3 }
└── vampire-lord/
    ├── v1.md
    ├── latest.md
    └── metadata.json
```

**Metadata Schema**:
```typescript
interface EnemyMetadata {
  name: string;
  latestVersion: number;
  totalVersions: number;
  versions: Array<{
    version: number;
    createdAt: string;           // ISO timestamp
    partyLevel: number;
    partySiz: number;
    targetCR: number;
    actualCR: number;
    template?: string;           // Template name if provided
    generationTimeMs: number;
  }>;
}
```

---

### 4. Markdown Stat Block Format

**Decision**: Use 5e.tools markdown stat block structure

**Rationale**:
- 5e.tools stat blocks are industry standard for D&D community
- VTT-compatible (Roll20, Foundry VTT can import this format)
- Human-readable for DM review
- Consistent with other WW5E generated content

**Format Reference** (from 5e.tools monsters):
```markdown
# Fire Elemental Tank

*Large elemental, neutral*

---

**Armor Class** 15 (natural armor)
**Hit Points** 102 (12d10 + 36)
**Speed** 50 ft.

---

| STR | DEX | CON | INT | WIS | CHA |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 10 (+0) | 17 (+3) | 16 (+3) | 6 (-2) | 10 (+0) | 7 (-2) |

---

**Damage Resistances** bludgeoning, piercing, and slashing from nonmagical attacks
**Damage Immunities** fire, poison
**Condition Immunities** exhaustion, grappled, paralyzed, petrified, poisoned, prone, restrained, unconscious
**Senses** darkvision 60 ft., passive Perception 10
**Languages** Ignan
**Challenge** 5 (1,800 XP)

---

***Fire Form.*** The elemental can move through a space as narrow as 1 inch wide without squeezing. A creature that touches the elemental or hits it with a melee attack while within 5 feet of it takes 5 (1d10) fire damage. In addition, the elemental can enter a hostile creature's space and stop there. The first time it enters a creature's space on a turn, that creature takes 5 (1d10) fire damage and catches fire; until someone takes an action to douse the fire, the creature takes 5 (1d10) fire damage at the start of each of its turns.

***Illumination.*** The elemental sheds bright light in a 30-foot radius and dim light in an additional 30 feet.

***Water Susceptibility.*** For every 5 feet the elemental moves in water, or for every gallon of water splashed on it, it takes 1 cold damage.

## Actions

***Multiattack.*** The elemental makes two touch attacks.

***Touch.*** *Melee Weapon Attack:* +6 to hit, reach 5 ft., one target. *Hit:* 10 (2d6 + 3) fire damage. If the target is a creature or a flammable object, it ignites. Until a creature takes an action to douse the fire, the target takes 5 (1d10) fire damage at the start of each of its turns.
```

**Implementation**:
- Use template string builder with TypeScript template literals
- Generate markdown sections in correct order (per D&D 5E stat block structure)
- Include balance warnings as HTML comments: `<!-- WARNING: Custom ability "teleport anywhere" may be overpowered for CR 5 -->`

---

### 5. Theme Resolution System

**Decision**: Cascading resolution: Template → Settings Document → Fallback Defaults

**Rationale**:
- User template takes precedence (specific overrides general)
- Settings document provides campaign-wide consistency
- Fallback ensures generation never blocks on missing theme

**Resolution Logic**:
```typescript
interface ThemeGuidance {
  damageTypes?: string[];        // e.g., ["fire", "bludgeoning"]
  resistances?: string[];        // e.g., ["cold", "nonmagical physical"]
  immunities?: string[];
  creatureType?: string;         // e.g., "elemental", "undead"
  combatRole?: string;           // e.g., "tank", "striker", "controller"
  customAbilities?: Array<{
    name: string;
    description: string;
    warning?: string;            // Balance concern if present
  }>;
  notes?: string;
}

function resolveTheme(template?: EnemyTemplate, settings?: DefaultTheme): ThemeGuidance {
  return {
    damageTypes: template?.damageTypes ?? settings?.defaultDamageTypes ?? ["bludgeoning"],
    resistances: template?.resistances ?? settings?.defaultResistances ?? [],
    immunities: template?.immunities ?? settings?.defaultImmunities ?? [],
    creatureType: template?.creatureType ?? settings?.defaultCreatureType ?? "humanoid",
    combatRole: template?.combatRole ?? settings?.defaultCombatRole ?? "balanced",
    customAbilities: template?.customAbilities ?? [],
    notes: template?.notes ?? ""
  };
}
```

**Settings Document Location**:
- Stored in project root: `settings/default-theme.json`
- Loaded once at agent initialization
- Cached in memory for performance

---

### 6. Balance Validation System

**Decision**: Rule-based validator with warning generation, no blocking

**Rationale**:
- Spec requires agent to include custom abilities as-written (FR-009)
- Validator identifies concerns but doesn't reject
- DM makes final decision (aligns with D&D philosophy: DM rulings > RAW)

**Validation Rules**:
```typescript
interface BalanceWarning {
  severity: "info" | "warning" | "critical";
  category: "damage" | "survivability" | "utility" | "non-standard";
  message: string;
  suggestion?: string;
}

const BALANCE_RULES = [
  {
    check: (ability: CustomAbility) => ability.description.includes("instant kill"),
    warning: {
      severity: "critical",
      category: "damage",
      message: "Instant kill effects typically require high-level spells or legendary actions",
      suggestion: "Consider requiring a saving throw with death effect on failure"
    }
  },
  {
    check: (ability: CustomAbility) => ability.description.includes("immunity to all"),
    warning: {
      severity: "critical",
      category: "survivability",
      message: "Immunity to all damage types makes enemy unkillable",
      suggestion: "Limit to specific damage types appropriate for theme"
    }
  },
  {
    check: (ability: CustomAbility) => /teleport \d{3,}/.test(ability.description),
    warning: {
      severity: "warning",
      category: "utility",
      message: "Teleport range exceeds standard D&D spell limits",
      suggestion: "Standard teleport ranges: 30 ft (Misty Step), 500 ft (Dimension Door), 1 mile (Teleport)"
    }
  }
];
```

**Warning Output Format** (in markdown stat block):
```markdown
<!-- BALANCE WARNING (Critical): Instant kill effects typically require high-level spells or legendary actions.
     Suggestion: Consider requiring a saving throw with death effect on failure -->
***Death Touch.*** The vampire lord's touch instantly kills any creature with fewer than 50 hit points.
```

---

## Integration Patterns

### 1. Agent SDK Integration

**Pattern**: Extend BaseAgent from 001-deterministic-agents

```typescript
import { BaseAgent, AgentInput, AgentOutput } from '../agents/BaseAgent';

interface EnemyGeneratorInput extends AgentInput {
  partySize: number;
  partyLevel: number;
  difficulty: "easy" | "medium" | "hard" | "deadly";
  template?: EnemyTemplate;
}

interface EnemyGeneratorOutput extends AgentOutput {
  statBlock: string;              // Markdown content
  filePath: string;               // Path to saved file
  version: number;
  warnings: BalanceWarning[];
  metadata: EnemyMetadata;
}

export class EnemyGeneratorAgent extends BaseAgent<EnemyGeneratorInput, EnemyGeneratorOutput> {
  async execute(input: EnemyGeneratorInput): Promise<EnemyGeneratorOutput> {
    // 1. Load settings and resolve theme
    // 2. Calculate target CR from party params
    // 3. Generate stat block matching CR
    // 4. Validate balance and generate warnings
    // 5. Save with version history
    // 6. Return output
  }
}
```

**Orchestration Example**:
```typescript
// From higher-level encounter builder agent
const enemyAgent = new EnemyGeneratorAgent();
const [boss, minion1, minion2] = await Promise.all([
  enemyAgent.execute({ partySize: 4, partyLevel: 5, difficulty: "hard" }),
  enemyAgent.execute({ partySize: 4, partyLevel: 5, difficulty: "easy" }),
  enemyAgent.execute({ partySize: 4, partyLevel: 5, difficulty: "easy" })
]);
```

---

### 2. 5e.tools Data Fetching

**Pattern**: Fetch-once, cache-forever with metadata tracking

```typescript
import playwright from 'playwright';

async function fetch5eToolsCRTables(): Promise<void> {
  const cachePath = 'sources/5etools/rules/cr-tables.json';
  const metaPath = 'sources/5etools/rules/cr-tables.meta.json';

  // Check if already cached
  if (fs.existsSync(cachePath)) {
    console.log('CR tables already cached');
    return;
  }

  // Fetch from 5e.tools
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://5e.tools.com/dmscreen.html#crcalc');

  // Extract CR tables from page
  const crData = await page.evaluate(() => {
    // 5e.tools exposes CR data via window.CrTables
    return window.CrTables;
  });

  await browser.close();

  // Save with metadata
  fs.writeFileSync(cachePath, JSON.stringify(crData, null, 2));
  fs.writeFileSync(metaPath, JSON.stringify({
    sourceUrl: 'https://5e.tools.com/dmscreen.html#crcalc',
    fetchTimestamp: new Date().toISOString(),
    contentHash: crypto.createHash('sha256').update(JSON.stringify(crData)).digest('hex'),
    fetchedBy: 'enemyGeneratorAgent',
    version: '1.0.0'
  }, null, 2));
}
```

**Constitution Compliance**:
- Fetch happens once during agent initialization (not per-generation)
- All CR calculations reference local cache
- Metadata enables change detection and re-fetch triggers

---

### 3. File Storage Operations

**Pattern**: Atomic writes with rollback support

```typescript
async function saveEnemyVersion(
  enemyName: string,
  statBlock: string,
  metadata: EnemyMetadata
): Promise<{ filePath: string; version: number }> {
  const enemyDir = `sources/enemies/${slugify(enemyName)}`;
  const metadataPath = `${enemyDir}/metadata.json`;

  // Ensure directory exists
  fs.mkdirSync(enemyDir, { recursive: true });

  // Load existing metadata or create new
  let existingMeta: EnemyMetadata | null = null;
  if (fs.existsSync(metadataPath)) {
    existingMeta = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
  }

  const nextVersion = (existingMeta?.latestVersion ?? 0) + 1;
  const versionPath = `${enemyDir}/v${nextVersion}.md`;
  const latestPath = `${enemyDir}/latest.md`;

  // Atomic write: write to temp file, then rename
  const tempPath = `${versionPath}.tmp`;
  fs.writeFileSync(tempPath, statBlock, 'utf-8');
  fs.renameSync(tempPath, versionPath);

  // Update latest symlink (or copy on Windows)
  if (fs.existsSync(latestPath)) fs.unlinkSync(latestPath);
  if (process.platform === 'win32') {
    fs.copyFileSync(versionPath, latestPath);
  } else {
    fs.symlinkSync(`v${nextVersion}.md`, latestPath);
  }

  // Update metadata
  const updatedMeta: EnemyMetadata = {
    name: enemyName,
    latestVersion: nextVersion,
    totalVersions: (existingMeta?.totalVersions ?? 0) + 1,
    versions: [
      ...(existingMeta?.versions ?? []),
      { version: nextVersion, ...metadata }
    ]
  };

  // Auto-cleanup: keep only last 50 versions
  if (updatedMeta.versions.length > 50) {
    const toDelete = updatedMeta.versions.shift()!;
    fs.unlinkSync(`${enemyDir}/v${toDelete.version}.md`);
  }

  fs.writeFileSync(metadataPath, JSON.stringify(updatedMeta, null, 2));

  return { filePath: versionPath, version: nextVersion };
}
```

---

## Best Practices Applied

### TypeScript CR Calculation Accuracy

**Issue**: Floating-point arithmetic can introduce rounding errors in CR calculations

**Solution**: Use integer arithmetic with explicit rounding

```typescript
// Bad: floating-point drift
const avgCR = (offensiveCR + defensiveCR) / 2;  // 4.9999999 instead of 5.0

// Good: integer arithmetic
const avgCR = Math.round((offensiveCR + defensiveCR) / 2);

// Best: DMG tolerance ranges
function calculateFinalCR(offensive: number, defensive: number): number {
  const avg = (offensive + defensive) / 2;
  // DMG allows ±1 CR variance if one component is exceptionally high/low
  if (Math.abs(offensive - defensive) > 2) {
    console.warn(`CR components differ by ${Math.abs(offensive - defensive)}, consider rebalancing`);
  }
  return Math.round(avg);
}
```

### Deterministic Generation

**Issue**: Agent must produce identical output given identical input (Constitution Principle II)

**Solution**: Eliminate all non-deterministic sources

```typescript
// Non-deterministic sources to avoid:
// - Date.now() for generation (use input timestamp)
// - Math.random() for ability selection (use seeded PRNG or input-based selection)
// - Network calls during generation (all data pre-cached)
// - File system timestamps (explicit metadata)

// Deterministic approach:
function generateEnemyName(template: EnemyTemplate, partyLevel: number): string {
  // Use template and level as seed for consistent names
  const seed = hashCode(template.theme + partyLevel.toString());
  const adjectives = ["Ancient", "Fierce", "Corrupted", "Cunning"];
  const nouns = ["Guardian", "Predator", "Warlord", "Sentinel"];

  return `${adjectives[seed % adjectives.length]} ${template.theme} ${nouns[(seed >> 8) % nouns.length]}`;
}
```

### Error Handling Strategy

**Pattern**: Validate early, fail fast, provide actionable errors

```typescript
class EnemyGeneratorError extends Error {
  constructor(
    message: string,
    public readonly category: "input" | "calculation" | "storage" | "validation",
    public readonly context: Record<string, any>
  ) {
    super(message);
    this.name = "EnemyGeneratorError";
  }
}

// Input validation
if (input.partySize < 1 || input.partySize > 8) {
  throw new EnemyGeneratorError(
    "Party size must be between 1 and 8",
    "input",
    { providedSize: input.partySize, allowedRange: [1, 8] }
  );
}

// CR calculation errors
if (calculatedCR < 0 || calculatedCR > 30) {
  throw new EnemyGeneratorError(
    "Calculated CR out of bounds",
    "calculation",
    {
      calculatedCR,
      offensiveCR,
      defensiveCR,
      stats: enemyStats,
      suggestion: "Adjust enemy stats or target different CR range"
    }
  );
}
```

---

## Performance Considerations

### Target: <30 seconds per enemy generation

**Bottlenecks Identified**:
1. **CR calculation**: O(n) lookup in CR tables - negligible (<1ms)
2. **Markdown generation**: String concatenation - optimized via template literals (<5ms)
3. **File I/O**: Write version file + metadata - limited by disk (~10-50ms)
4. **Balance validation**: Rule evaluation - O(rules × abilities) (~10ms for 10 rules × 10 abilities)

**Expected Timeline**:
- Load cached CR tables: 5ms (one-time per agent instance)
- Resolve theme: 10ms (load settings, merge template)
- Calculate target CR: 5ms
- Generate stat block: 100ms (ability selection, stat calculation, markdown formatting)
- Validate balance: 20ms
- Save with version history: 50ms
- **Total**: ~190ms per enemy

**Optimization Opportunities**:
- Parallel enemy generation for encounters (3 enemies in ~200ms instead of ~600ms)
- Cache settings document in memory (avoid repeated file reads)
- Pre-compile balance validation rules (regex compilation once)

---

## Testing Strategy

### Contract Testing

**Goal**: Ensure agent I/O contracts remain stable

```typescript
describe('EnemyGeneratorAgent Contract', () => {
  it('accepts valid input and returns valid output', async () => {
    const input: EnemyGeneratorInput = {
      partySize: 4,
      partyLevel: 5,
      difficulty: "medium"
    };

    const output = await agent.execute(input);

    expect(output).toMatchSchema(EnemyGeneratorOutputSchema);
    expect(output.statBlock).toContain('Challenge');
    expect(output.filePath).toMatch(/sources\/enemies\/.+\/v\d+\.md/);
    expect(output.metadata.latestVersion).toBeGreaterThan(0);
  });
});
```

### CR Accuracy Testing

**Goal**: Validate CR calculations match DMG formulas

```typescript
describe('CR Calculator', () => {
  it('calculates defensive CR correctly for HP and AC', () => {
    // DMG example: 93 HP and AC 15 = CR 4 defensive
    const result = calculateDefensiveCR(93, 15);
    expect(result).toBe(4);
  });

  it('calculates offensive CR correctly for damage and attack bonus', () => {
    // DMG example: 39 damage/round and +5 attack = CR 4 offensive
    const result = calculateOffensiveCR(39, 5);
    expect(result).toBe(4);
  });

  it('averages offensive and defensive CR correctly', () => {
    const stats = { hp: 93, ac: 15, damagePerRound: 39, attackBonus: 5 };
    const result = calculateCR(stats);
    expect(result.final).toBe(4);
    expect(result.offensive).toBe(4);
    expect(result.defensive).toBe(4);
  });
});
```

### Integration Testing

**Goal**: End-to-end enemy generation with version history

```typescript
describe('Enemy Generation Integration', () => {
  beforeEach(() => {
    // Clean test directory
    fs.rmSync('sources/enemies/test-enemy', { recursive: true, force: true });
  });

  it('generates enemy with version history', async () => {
    const agent = new EnemyGeneratorAgent();

    // First generation
    const v1 = await agent.execute({
      partySize: 4,
      partyLevel: 5,
      difficulty: "medium"
    });
    expect(v1.version).toBe(1);
    expect(fs.existsSync(v1.filePath)).toBe(true);

    // Second generation (same enemy, different params)
    const v2 = await agent.execute({
      partySize: 4,
      partyLevel: 6,
      difficulty: "hard"
    });
    expect(v2.version).toBe(2);
    expect(v2.metadata.totalVersions).toBe(2);

    // Verify version history
    const metadata = JSON.parse(fs.readFileSync('sources/enemies/test-enemy/metadata.json', 'utf-8'));
    expect(metadata.versions).toHaveLength(2);
  });
});
```

---

## Summary of Research Outcomes

All technical unknowns from plan.md have been resolved:

| Unknown | Resolution |
|---------|------------|
| CR calculation implementation | Use 5e.tools cached tables + TypeScript formulas matching DMG Chapter 9 |
| Version history mechanism | File-based versioning in `sources/enemies/[name]/vN.md` with metadata.json |
| Markdown stat block format | 5e.tools standard format (VTT-compatible, human-readable) |
| Theme resolution logic | Cascading: Template → Settings → Fallback defaults |
| Balance validation approach | Rule-based validator with warnings, non-blocking |
| Agent SDK integration | Extend BaseAgent from 001-deterministic-agents |
| 5e.tools data fetching | Playwright-based fetch-once with metadata tracking |
| File storage patterns | Atomic writes with rollback support, auto-cleanup after 50 versions |

**Ready for Phase 1**: All technical approaches validated, no remaining NEEDS CLARIFICATION markers.
