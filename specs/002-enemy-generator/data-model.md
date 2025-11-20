# Data Model: Enemy Generator Agent

**Feature**: Enemy Generator Agent (002-enemy-generator)
**Date**: 2025-11-20
**Phase**: 1 - Data Model Design

## Overview

This document defines all data structures, entities, and their relationships for the Enemy Generator Agent. All models are implemented in TypeScript with strict type safety.

## Core Entities

### 1. EnemyStatBlock

The primary output entity representing a complete D&D 5E creature.

```typescript
interface EnemyStatBlock {
  // Basic Information
  name: string;
  size: CreatureSize;
  type: CreatureType;
  alignment: Alignment;

  // Defensive Statistics
  armorClass: number;
  acSource?: string;                    // e.g., "natural armor", "mage armor"
  hitPoints: number;
  hitDice: string;                      // e.g., "12d10 + 36"
  speed: MovementSpeeds;

  // Ability Scores
  abilityScores: AbilityScores;

  // Modifiers and Bonuses
  savingThrows?: SavingThrows;
  skills?: Skills;
  damageResistances?: string[];
  damageImmunities?: string[];
  damageVulnerabilities?: string[];
  conditionImmunities?: string[];

  // Senses and Communication
  senses: string[];                     // e.g., ["darkvision 60 ft.", "passive Perception 10"]
  languages: string[];                  // e.g., ["Common", "Ignan"]

  // Challenge and Experience
  challengeRating: number;
  experiencePoints: number;

  // Special Traits (passive abilities)
  traits: SpecialAbility[];

  // Actions (active abilities)
  actions: SpecialAbility[];
  reactions?: SpecialAbility[];
  legendaryActions?: LegendaryAction;
  lairActions?: SpecialAbility[];

  // Metadata
  source: string;                       // Citation to source documents
  balanceWarnings: BalanceWarning[];   // Generated validation warnings
  themeGuidance?: string;               // Applied theme information
}

// Supporting Types
type CreatureSize = "Tiny" | "Small" | "Medium" | "Large" | "Huge" | "Gargantuan";

type CreatureType =
  | "aberration"
  | "beast"
  | "celestial"
  | "construct"
  | "dragon"
  | "elemental"
  | "fey"
  | "fiend"
  | "giant"
  | "humanoid"
  | "monstrosity"
  | "ooze"
  | "plant"
  | "undead";

type Alignment =
  | "lawful good"
  | "neutral good"
  | "chaotic good"
  | "lawful neutral"
  | "true neutral"
  | "chaotic neutral"
  | "lawful evil"
  | "neutral evil"
  | "chaotic evil"
  | "unaligned";

interface MovementSpeeds {
  walk: number;                         // In feet
  fly?: number;
  swim?: number;
  burrow?: number;
  climb?: number;
  hover?: boolean;                      // For flying creatures
}

interface AbilityScores {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

interface SavingThrows {
  strength?: number;
  dexterity?: number;
  constitution?: number;
  intelligence?: number;
  wisdom?: number;
  charisma?: number;
}

interface Skills {
  [skillName: string]: number;          // e.g., { "Perception": 5, "Stealth": 8 }
}

interface SpecialAbility {
  name: string;
  description: string;
  isCustom?: boolean;                   // True if from template, false if generated
  warningIndex?: number;                // Index into balanceWarnings array
}

interface LegendaryAction {
  description: string;                  // Header text (e.g., "Can take 3 legendary actions...")
  actions: SpecialAbility[];            // Individual legendary action options
}
```

**Validation Rules**:
- `hitPoints` must be positive integer
- `challengeRating` must be in range [0, 30]
- `abilityScores` must be in range [1, 30] per D&D 5E rules
- `experiencePoints` must match CR per DMG table
- Ability score modifiers calculated as: `Math.floor((score - 10) / 2)`

**State Transitions**: Immutable after creation (new versions create new instances)

---

### 2. PartyProfile

Input entity describing the adventuring party for CR targeting.

```typescript
interface PartyProfile {
  size: number;                         // 1-8 players
  averageLevel: number;                 // 1-20
  difficulty: EncounterDifficulty;
  composition?: PartyComposition;       // Optional detailed breakdown
}

type EncounterDifficulty = "easy" | "medium" | "hard" | "deadly";

interface PartyComposition {
  fighters: number;                     // Martial characters
  casters: number;                      // Full casters (wizard, cleric, etc.)
  halfCasters: number;                  // Paladin, ranger, etc.
  rogues: number;                       // Skill-focused characters
  tanks: number;                        // High AC/HP characters
  healers: number;                      // Characters with healing abilities
}
```

**Validation Rules**:
- `size` must be in range [1, 8]
- `averageLevel` must be in range [1, 20]
- If `composition` provided, sum of all roles should equal `size`

**Relationships**:
- Used by `ChallengeRatingCalculator` to determine target CR
- Influences ability selection in `StatBlockGenerator`

---

### 3. EnemyTemplate

Optional input entity for themed enemy customization.

```typescript
interface EnemyTemplate {
  theme: string;                        // e.g., "fire elemental", "vampire lord"
  creatureType?: CreatureType;
  size?: CreatureSize;
  alignment?: Alignment;

  // Thematic elements
  damageTypes?: string[];               // Preferred damage types (e.g., ["fire", "bludgeoning"])
  resistances?: string[];               // Suggested resistances
  immunities?: string[];                // Suggested immunities
  vulnerabilities?: string[];           // Suggested vulnerabilities

  // Combat role guidance
  combatRole?: CombatRole;
  preferredRange?: "melee" | "ranged" | "mixed";

  // Custom abilities (included as-written per FR-009)
  customAbilities?: CustomAbility[];

  // Additional guidance
  notes?: string;                       // Freeform notes from DM
}

type CombatRole = "tank" | "striker" | "controller" | "support" | "balanced";

interface CustomAbility {
  name: string;
  description: string;
  type: "trait" | "action" | "reaction" | "legendary";
}
```

**Validation Rules**:
- `theme` is required (non-empty string)
- Custom ability `name` must be unique within template
- No validation on mechanical validity (per FR-009 spec)

**Relationships**:
- Merged with `DefaultTheme` by `ThemeResolver`
- Custom abilities included in final `EnemyStatBlock.traits` or `EnemyStatBlock.actions`

---

### 4. DefaultTheme

Configuration entity from project settings providing baseline guidance.

```typescript
interface DefaultTheme {
  campaignSetting: string;              // e.g., "Forgotten Realms", "Eberron"
  defaultCreatureType: CreatureType;
  defaultSize: CreatureSize;
  defaultAlignment: Alignment;

  // Common thematic elements for this campaign
  commonDamageTypes: string[];
  commonResistances: string[];
  commonImmunities: string[];

  // Combat philosophy
  preferredCombatRole: CombatRole;
  difficultyBias: number;               // -1 to 1, adjusts CR calculations

  // Mechanical preferences
  preferLegendaryActions: boolean;      // For solo bosses
  preferLairActions: boolean;
  preferMultiattack: boolean;

  // Flavor text guidelines
  descriptionTone: "gritty" | "heroic" | "dark" | "whimsical";
  namingConvention?: string;            // Pattern for enemy names
}
```

**Storage**: Located at `settings/default-theme.json` in project root

**Validation Rules**:
- Must be valid JSON matching this schema
- `difficultyBias` must be in range [-1, 1]

**Relationships**:
- Loaded once at agent initialization
- Used as fallback when `EnemyTemplate` doesn't specify values
- Never mutated during generation (read-only)

---

### 5. ChallengeRating

Internal calculation entity for CR determination.

```typescript
interface ChallengeRating {
  targetCR: number;                     // Desired CR based on party
  offensiveCR: number;                  // Calculated from damage output
  defensiveCR: number;                  // Calculated from HP/AC
  finalCR: number;                      // Average of offensive/defensive
  proficiencyBonus: number;             // Based on final CR

  // Breakdown for transparency
  breakdown: {
    targetHP: number;                   // Expected HP for target CR
    targetAC: number;                   // Expected AC for target CR
    targetDamagePerRound: number;       // Expected damage output
    targetAttackBonus: number;          // Expected attack bonus

    actualHP: number;                   // Generated enemy's HP
    actualAC: number;                   // Generated enemy's AC
    actualDamagePerRound: number;       // Generated enemy's damage
    actualAttackBonus: number;          // Generated enemy's attack bonus

    defensiveAdjustments: string[];     // Reasons for CR adjustments
    offensiveAdjustments: string[];     // Reasons for CR adjustments
  };

  // Validation
  isBalanced: boolean;                  // Within ±0.5 of target
  variance: number;                     // Difference between target and final
}
```

**Validation Rules**:
- `variance` should be ≤ 0.5 for balanced enemies (per spec SC-001)
- `offensiveCR` and `defensiveCR` should differ by ≤ 2 (DMG guidance)

**Calculations** (from DMG Chapter 9):
```typescript
// Defensive CR Lookup
function calculateDefensiveCR(hp: number, ac: number, crTables: CRTables): number {
  // Find CR tier from HP
  let baseCR = crTables.defensiveCR.find(tier =>
    hp >= tier.hpRange[0] && hp <= tier.hpRange[1]
  )?.cr ?? 0;

  // Adjust for AC difference from expected
  const expectedAC = crTables.defensiveCR.find(t => t.cr === baseCR)?.acRange[1] ?? 13;
  const acDifference = ac - expectedAC;
  const crAdjustment = Math.floor(acDifference / 2);  // +2 AC = +1 CR

  return Math.max(0, baseCR + crAdjustment);
}

// Offensive CR Lookup
function calculateOffensiveCR(damagePerRound: number, attackBonus: number, crTables: CRTables): number {
  // Find CR tier from damage
  let baseCR = crTables.offensiveCR.find(tier =>
    damagePerRound >= tier.damageRange[0] && damagePerRound <= tier.damageRange[1]
  )?.cr ?? 0;

  // Adjust for attack bonus difference
  const expectedAttack = crTables.offensiveCR.find(t => t.cr === baseCR)?.attackBonus ?? 3;
  const attackDifference = attackBonus - expectedAttack;
  const crAdjustment = Math.floor(attackDifference / 2);  // +2 attack = +1 CR

  return Math.max(0, baseCR + crAdjustment);
}

// Final CR
function calculateFinalCR(offensive: number, defensive: number): number {
  return Math.round((offensive + defensive) / 2);
}
```

---

### 6. BalanceWarning

Validation entity for mechanical concerns.

```typescript
interface BalanceWarning {
  severity: WarningLevel;
  category: WarningCategory;
  abilityName: string;                  // Which ability triggered warning
  message: string;                      // Human-readable explanation
  suggestion?: string;                  // Optional fix recommendation
  ruleViolated?: string;                // D&D rule reference if applicable
}

type WarningLevel = "info" | "warning" | "critical";

type WarningCategory =
  | "damage"              // Damage output concerns
  | "survivability"       // HP/AC/resistances concerns
  | "utility"             // Mobility/control concerns
  | "non-standard"        // Breaks D&D 5E rules
  | "overpowered"         // Significantly exceeds CR budget
  | "underpowered"        // Significantly under CR budget
  | "unclear";            // Ability description ambiguous

interface WarningRule {
  id: string;                           // Unique rule identifier
  check: (ability: CustomAbility, cr: number) => boolean;
  generateWarning: (ability: CustomAbility, cr: number) => BalanceWarning;
}
```

**Example Warnings**:
```typescript
const INSTANT_KILL_RULE: WarningRule = {
  id: "instant-kill",
  check: (ability) => /instant(ly)? (kill|death)/i.test(ability.description),
  generateWarning: (ability) => ({
    severity: "critical",
    category: "damage",
    abilityName: ability.name,
    message: "Instant kill effects typically require high-level spells or legendary actions",
    suggestion: "Consider requiring a saving throw with death effect on failure (e.g., DC 17 Constitution save or drop to 0 HP)",
    ruleViolated: "Power Word Kill (9th level spell) is instant kill benchmark"
  })
};

const TELEPORT_RANGE_RULE: WarningRule = {
  id: "teleport-range",
  check: (ability) => {
    const match = ability.description.match(/teleport\D*(\d+)/i);
    return match && parseInt(match[1]) > 500;
  },
  generateWarning: (ability) => ({
    severity: "warning",
    category: "utility",
    abilityName: ability.name,
    message: "Teleport range exceeds standard D&D spell limits",
    suggestion: "Standard ranges: 30 ft (Misty Step), 500 ft (Dimension Door). Consider lowering range or adding restrictions (e.g., line of sight, recharge 5-6)",
    ruleViolated: "PHB teleportation spell ranges"
  })
};
```

**Relationships**:
- Generated by `BalanceValidator` during stat block creation
- Stored in `EnemyStatBlock.balanceWarnings`
- Rendered as HTML comments in markdown output

---

### 7. EnemyMetadata

Version history and generation metadata.

```typescript
interface EnemyMetadata {
  name: string;
  slug: string;                         // URL-safe name (e.g., "fire-elemental-tank")
  latestVersion: number;
  totalVersions: number;
  createdAt: string;                    // ISO timestamp of first version
  updatedAt: string;                    // ISO timestamp of latest version

  versions: VersionEntry[];
}

interface VersionEntry {
  version: number;
  createdAt: string;                    // ISO timestamp
  filePath: string;                     // Relative path to version file

  // Input parameters for this generation
  input: {
    partySize: number;
    partyLevel: number;
    difficulty: EncounterDifficulty;
    templateUsed?: string;              // Template name or "default"
  };

  // Output metrics
  output: {
    targetCR: number;
    actualCR: number;
    crVariance: number;                 // |target - actual|
    warningCount: number;               // Number of balance warnings
    generationTimeMs: number;
  };

  // Change tracking
  changeDescription?: string;           // Optional user note
  changedBy?: string;                   // User or agent identifier
}
```

**Storage**: Saved as `sources/enemies/[slug]/metadata.json`

**Validation Rules**:
- `latestVersion` must equal `versions.length`
- `versions` array must be sorted by `version` ascending
- Version numbers must be sequential starting from 1

**Relationships**:
- Updated by `VersionHistoryService.saveVersion()`
- Queried by `VersionHistoryService.getHistory()`
- Used for rollback operations

---

## Data Flow Diagram

```text
┌─────────────────┐
│  User Input     │
│  - PartyProfile │
│  - EnemyTemplate│ (optional)
└────────┬────────┘
         │
         v
┌────────────────────────┐
│  ThemeResolver         │
│  Merges:               │
│  - EnemyTemplate       │
│  - DefaultTheme        │
│  - Fallback defaults   │
└────────┬───────────────┘
         │
         v
┌────────────────────────┐
│  CRCalculator          │
│  - Calculates targetCR │
│  - Looks up DMG tables │
└────────┬───────────────┘
         │
         v
┌────────────────────────┐
│  StatBlockGenerator    │
│  - Generates abilities │
│  - Calculates stats    │
│  - Creates stat block  │
└────────┬───────────────┘
         │
         v
┌────────────────────────┐
│  BalanceValidator      │
│  - Evaluates rules     │
│  - Generates warnings  │
└────────┬───────────────┘
         │
         v
┌────────────────────────┐
│  MarkdownFormatter     │
│  - Formats stat block  │
│  - Embeds warnings     │
└────────┬───────────────┘
         │
         v
┌────────────────────────┐
│  VersionHistoryService │
│  - Saves to sources/   │
│  - Updates metadata    │
│  - Creates version     │
└────────┬───────────────┘
         │
         v
┌────────────────────────┐
│  Output                │
│  - EnemyStatBlock      │
│  - File path           │
│  - Version number      │
│  - Warnings            │
└────────────────────────┘
```

---

## Relationships Between Entities

### EnemyStatBlock Composition

```text
EnemyStatBlock
├── Has 1 ChallengeRating (calculated during generation)
├── Has 0..* BalanceWarning (from validation)
├── Has 0..1 EnemyTemplate (optional input)
└── References 1 DefaultTheme (via settings)
```

### Version History Relationships

```text
EnemyMetadata
└── Has 1..50 VersionEntry (max 50 versions, auto-cleanup)
    └── References 1 file (sources/enemies/[slug]/vN.md)

EnemyStatBlock (version N)
├── Stored as markdown file
└── Tracked in EnemyMetadata.versions[N-1]
```

### Input Resolution Chain

```text
PartyProfile → CRCalculator → targetCR
EnemyTemplate → ThemeResolver ← DefaultTheme → ThemeGuidance
ThemeGuidance + targetCR → StatBlockGenerator → EnemyStatBlock
```

---

## Storage Mapping

### File System Layout

```text
sources/
├── 5etools/
│   └── rules/
│       ├── cr-tables.json              → CRTables (cached reference data)
│       └── cr-tables.meta.json         → FetchMetadata
│
└── enemies/
    ├── ancient-fire-guardian/
    │   ├── v1.md                       → EnemyStatBlock (version 1, markdown)
    │   ├── v2.md                       → EnemyStatBlock (version 2, markdown)
    │   ├── latest.md                   → Symlink to latest version
    │   └── metadata.json               → EnemyMetadata
    │
    └── corrupted-vampire-lord/
        ├── v1.md
        ├── latest.md
        └── metadata.json

settings/
└── default-theme.json                  → DefaultTheme
```

### Memory Structures

```typescript
// Agent maintains these in memory during execution
class EnemyGeneratorAgent {
  private crTables: CRTables;           // Loaded once from cache
  private defaultTheme: DefaultTheme;   // Loaded once from settings
  private validationRules: WarningRule[];  // Pre-compiled rules

  // Per-generation state
  private currentGeneration: {
    input: { partyProfile: PartyProfile; template?: EnemyTemplate };
    theme: ThemeGuidance;                // Resolved theme
    targetCR: number;                    // Calculated target
    statBlock: EnemyStatBlock;           // Generated enemy
    warnings: BalanceWarning[];          // Validation results
  };
}
```

---

## Validation Constraints

### Cross-Entity Validation

```typescript
// CR variance check (spec SC-001)
function validateCRAccuracy(target: number, actual: number): boolean {
  return Math.abs(target - actual) <= 0.5;
}

// Attack bonus must align with CR
function validateAttackBonus(cr: number, attackBonus: number, proficiency: number): boolean {
  const expectedRange = [proficiency + 2, proficiency + 5];  // Typical ability mod range
  return attackBonus >= expectedRange[0] && attackBonus <= expectedRange[1];
}

// Saving throw DCs must follow formula
function validateSaveDC(dc: number, proficiency: number, abilityMod: number): boolean {
  return dc === 8 + proficiency + abilityMod;
}

// HP must match hit dice
function validateHitPoints(hp: number, hitDice: string): boolean {
  const match = hitDice.match(/(\d+)d(\d+)\s*([+-]\s*\d+)?/);
  if (!match) return false;

  const [_, count, die, bonus] = match;
  const numDice = parseInt(count);
  const dieSize = parseInt(die);
  const bonusHP = bonus ? parseInt(bonus.replace(/\s/g, '')) : 0;

  const average = Math.floor(numDice * (dieSize + 1) / 2) + bonusHP;
  return Math.abs(hp - average) <= 1;  // Allow rounding difference
}
```

---

## Performance Considerations

### Memory Usage

**Estimated sizes** (per enemy generation):
- `EnemyStatBlock`: ~5 KB (with 10 abilities)
- `EnemyMetadata`: ~2 KB (with 10 versions)
- `ChallengeRating`: ~1 KB
- `BalanceWarning[]`: ~500 bytes (5 warnings avg)

**Total per enemy**: ~8.5 KB in memory, ~10 KB on disk (markdown + metadata)

**Scaling**:
- 1000 enemies = ~10 MB storage
- Metadata indexed for fast lookup (no need to parse all markdown files)
- Version cleanup prevents unbounded growth

### Caching Strategy

```typescript
// Cache expensive lookups
class CRCalculator {
  private crTableCache: Map<number, { defensive: CRTableRow; offensive: CRTableRow }> = new Map();

  getCRTablesForCR(cr: number): { defensive: CRTableRow; offensive: CRTableRow } {
    if (!this.crTableCache.has(cr)) {
      this.crTableCache.set(cr, {
        defensive: this.lookupDefensiveCR(cr),
        offensive: this.lookupOffensiveCR(cr)
      });
    }
    return this.crTableCache.get(cr)!;
  }
}
```

---

## Summary

All entities defined with:
- ✅ TypeScript interfaces for type safety
- ✅ Validation rules for data integrity
- ✅ Relationships and dependencies mapped
- ✅ Storage mapping to file system
- ✅ Performance considerations documented

**Ready for Phase 1 (continued)**: Contracts generation and quickstart guide.
