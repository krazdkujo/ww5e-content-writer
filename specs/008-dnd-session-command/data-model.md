# Data Model: D&D Session Command

**Feature**: 008-dnd-session-command
**Date**: 2025-11-24

## Entities

### SessionParameters

User-configurable settings for session generation.

```typescript
interface SessionParameters {
  /** User's natural language prompt describing session theme */
  prompt: string;

  /** Number of players in party (1-8, default: 4) */
  partySize: number;

  /** Average party level (1-20, default: 5) */
  partyLevel: number;

  /** Target session duration in hours (1-8, default: 4) */
  duration: number;

  /** Primary focus type for encounter weighting */
  focus: 'combat' | 'roleplay' | 'exploration' | 'balanced';

  /** Output file path (null = terminal output) */
  outputPath: string | null;
}
```

**Validation Rules**:
- `prompt`: Required, non-empty string
- `partySize`: Integer, 1-8 inclusive
- `partyLevel`: Integer, 1-20 inclusive
- `duration`: Number, 1-8 inclusive (supports decimals like 2.5)
- `focus`: Must be one of the four valid types
- `outputPath`: If provided, must be valid file path ending in `.md`

---

### EncounterType

Enumeration of supported encounter types.

```typescript
type EncounterType =
  | 'combat'
  | 'skill-challenge'
  | 'roleplay'
  | 'trap'
  | 'non-combat';
```

---

### Encounter

Individual scene within the session.

```typescript
interface Encounter {
  /** Sequential position in session (1-based) */
  sequence: number;

  /** Type of encounter */
  type: EncounterType;

  /** Descriptive title */
  title: string;

  /** Brief description for DM */
  description: string;

  /** Estimated duration in minutes */
  durationMinutes: number;

  /** Intensity level for pacing */
  intensity: 'low' | 'medium' | 'high';

  /** Session phase this encounter belongs to */
  phase: 'opening' | 'rising' | 'climax' | 'resolution';

  /** Expected resource cost */
  resourceCost: 'none' | 'low' | 'medium' | 'high';

  /** Combat-specific: Challenge Rating(s) */
  cr?: number | number[];

  /** Skill challenge/trap-specific: Difficulty Class */
  dc?: number;

  /** Trap-specific: Damage dice */
  trapDamage?: string;

  /** Skill challenge-specific: Required successes */
  successesRequired?: number;

  /** Optional DM notes */
  dmNotes?: string;
}
```

**Validation Rules**:
- `sequence`: Positive integer, unique within session
- `durationMinutes`: Positive integer, typically 5-90
- `cr`: If provided, must be within level-appropriate range
- `dc`: If provided, must match guide DC table for party level
- `trapDamage`: If provided, must match guide damage table pattern

---

### IntensityCurve

Representation of session pacing.

```typescript
interface IntensityCurve {
  /** Opening phase duration in minutes */
  openingDuration: number;

  /** Rising action duration in minutes */
  risingDuration: number;

  /** Climax duration in minutes */
  climaxDuration: number;

  /** Resolution duration in minutes */
  resolutionDuration: number;

  /** Text description of intensity pattern */
  description: string;
}
```

---

### ResourceManagement

Resource tracking expectations for the session.

```typescript
interface ResourceManagement {
  /** Suggested number of short rests */
  shortRests: number;

  /** Suggested short rest placement (after encounter N) */
  shortRestAfter: number[];

  /** Expected spell slot usage */
  expectedSpellSlotUsage: 'minimal' | 'moderate' | 'heavy';

  /** Expected hit point attrition */
  expectedHpAttrition: 'light' | 'moderate' | 'significant';

  /** Notes on resource pressure points */
  notes: string;
}
```

---

### SessionOutline

The primary output containing complete session structure.

```typescript
interface SessionOutline {
  /** Generated title based on prompt */
  title: string;

  /** Original user prompt */
  prompt: string;

  /** Input parameters used for generation */
  parameters: SessionParameters;

  /** Ordered list of encounters */
  encounters: Encounter[];

  /** Pacing information */
  intensityCurve: IntensityCurve;

  /** Resource management guidance */
  resourceManagement: ResourceManagement;

  /** Total estimated duration in minutes */
  totalDurationMinutes: number;

  /** Encounter type diversity count */
  encounterTypeCounts: Record<EncounterType, number>;

  /** Generation metadata */
  metadata: {
    generatedAt: string;
    generationTimeMs: number;
    guideVersion: string;
  };

  /** DM guidance notes */
  dmNotes: {
    pacingAdjustments: string;
    alternativePaths: string;
    backupEncounters: string;
  };
}
```

**Validation Rules**:
- `encounters`: Must contain at least 2 encounters
- `encounterTypeCounts`: At least 2 different types for 3+ hour sessions
- `totalDurationMinutes`: Must be within 15% of target duration

---

## Lookup Tables

### TimingTable

Maps encounter types to duration ranges.

```typescript
const TIMING_TABLE: Record<EncounterType, {
  quick: number;
  standard: number;
  extended: number;
}> = {
  'combat': { quick: 25, standard: 52, extended: 82 },
  'skill-challenge': { quick: 12, standard: 25, extended: 40 },
  'roleplay': { quick: 15, standard: 37, extended: 60 },
  'trap': { quick: 7, standard: 15, extended: 30 },
  'non-combat': { quick: 12, standard: 25, extended: 45 }
};
```

### DCTable

Maps party level ranges to DC values.

```typescript
const DC_TABLE: Record<string, {
  easy: number;
  medium: number;
  hard: number;
  veryHard: number;
}> = {
  '1-4': { easy: 10, medium: 13, hard: 15, veryHard: 18 },
  '5-10': { easy: 12, medium: 15, hard: 18, veryHard: 22 },
  '11-16': { easy: 15, medium: 18, hard: 22, veryHard: 25 },
  '17-20': { easy: 18, medium: 22, hard: 25, veryHard: 28 }
};
```

### CRTable

Maps difficulty to CR calculation.

```typescript
const CR_TABLE: Record<string, {
  crOffset: number;
  xpPerPlayer: number;
}> = {
  'easy': { crOffset: -2, xpPerPlayer: 25 },
  'medium': { crOffset: 0, xpPerPlayer: 50 },
  'hard': { crOffset: 1, xpPerPlayer: 75 },
  'deadly': { crOffset: 3, xpPerPlayer: 100 }
};
```

### TrapDamageTable

Maps party level ranges to trap damage dice.

```typescript
const TRAP_DAMAGE_TABLE: Record<string, {
  setback: string;
  dangerous: string;
  deadly: string;
}> = {
  '1-4': { setback: '1d10', dangerous: '2d10', deadly: '4d10' },
  '5-10': { setback: '2d10', dangerous: '4d10', deadly: '10d10' },
  '11-16': { setback: '4d10', dangerous: '10d10', deadly: '18d10' },
  '17-20': { setback: '10d10', dangerous: '18d10', deadly: '24d10' }
};
```

### PacingTable

Maps session duration to encounter count and rest expectations.

```typescript
const PACING_TABLE: Record<number, {
  encounterRange: [number, number];
  shortRests: [number, number];
}> = {
  2: { encounterRange: [2, 3], shortRests: [0, 1] },
  3: { encounterRange: [3, 4], shortRests: [1, 1] },
  4: { encounterRange: [4, 5], shortRests: [1, 2] },
  5: { encounterRange: [5, 7], shortRests: [2, 2] }
};
```

---

## State Transitions

### Session Generation Flow

```
Input: SessionParameters
  |
  v
[Parse & Validate] --> Error: Invalid parameters
  |
  v
[Extract Theme] --> Determine focus if not explicit
  |
  v
[Calculate Encounter Budget] --> Count and timing from duration
  |
  v
[Select Encounter Types] --> Based on focus and variety requirements
  |
  v
[Build Encounters] --> Apply CR/DC/timing from tables
  |
  v
[Calculate Intensity Curve] --> Assign phases
  |
  v
[Generate Resource Notes] --> Rest placement, attrition
  |
  v
[Validate Output] --> Check timing sum, type diversity
  |
  v
Output: SessionOutline
```

---

## Relationships

```
SessionParameters ─────┐
                       │
                       ▼
              SessionOutline
                    │
    ┌───────────────┼───────────────┐
    │               │               │
    ▼               ▼               ▼
Encounter[]   IntensityCurve  ResourceManagement
    │
    └──> Uses: TimingTable, DCTable, CRTable, TrapDamageTable
```
