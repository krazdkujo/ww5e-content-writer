# Data Model: Session Location and Encounter Flavor

**Feature**: 009-session-location-flavor
**Date**: 2025-11-24

## Overview

This document defines the data models for location information and encounter flavor text. These models extend the existing `SessionOutline` and `Encounter` interfaces.

---

## New Entities

### LocationOverview

Top-level description of the session's primary setting.

```typescript
/**
 * Overall location description for the session setting
 * Provides atmosphere, history, and environmental context
 */
export interface LocationOverview {
  /** Name of the overall location (e.g., "The Sunken Temple of Kael'thas") */
  name: string;

  /** Brief atmospheric description (1-2 sentences) */
  atmosphere: string;

  /** Optional historical context or lore hint */
  historyHint?: string;

  /** List of notable environmental features (3-5 items) */
  environmentalFeatures: EnvironmentalFeature[];

  /** General threat level of the environment */
  threatLevel: 'safe' | 'uneasy' | 'dangerous' | 'deadly';

  /** Dominant sensory theme (primary sense for descriptions) */
  dominantSense: 'sight' | 'sound' | 'smell' | 'touch';
}

/**
 * A notable feature of the location environment
 */
export interface EnvironmentalFeature {
  /** Short name of the feature */
  name: string;

  /** Description including sensory details */
  description: string;

  /** Whether this feature has mechanical implications */
  hasMechanicalEffect: boolean;

  /** Optional mechanical note (e.g., "difficult terrain", "dim light") */
  mechanicalNote?: string;
}
```

### EncounterArea

Specific location within the overall setting where an encounter occurs.

```typescript
/**
 * Location details for a specific encounter area
 */
export interface EncounterArea {
  /** Unique, memorable name for this area */
  name: string;

  /** Environmental description (2-3 sentences) */
  description: string;

  /** Sensory details array (at least 2) */
  sensoryDetails: SensoryDetail[];

  /** Notable objects or features in the area */
  notableFeatures: string[];
}

/**
 * A specific sensory detail for immersion
 */
export interface SensoryDetail {
  /** Which sense this detail engages */
  sense: 'sight' | 'sound' | 'smell' | 'touch' | 'taste';

  /** The detail itself */
  detail: string;
}
```

### FlavorText

DM-readable prose for encounter introduction.

```typescript
/**
 * Read-aloud text for DM presentation
 */
export interface FlavorText {
  /** The prose text (2-4 sentences, second person) */
  text: string;

  /** Whether this contains combat setup */
  includesThreatPresence: boolean;

  /** Suggested delivery tone */
  tone: 'mysterious' | 'tense' | 'welcoming' | 'ominous' | 'urgent' | 'calm';
}
```

### NamedEntity

A creature, NPC, or significant object with a proper name.

```typescript
/**
 * Entity type categories for naming conventions
 */
export type EntityCategory =
  | 'elemental'
  | 'undead'
  | 'humanoid'
  | 'beast'
  | 'monstrosity'
  | 'fiend'
  | 'celestial'
  | 'construct'
  | 'group';

/**
 * A named entity in the session
 */
export interface NamedEntity {
  /** The creative name (e.g., "Cindermaw", "The Hollow Knight") */
  name: string;

  /** Entity category for naming pattern context */
  category: EntityCategory;

  /** Brief descriptor (e.g., "fire elemental guardian", "skeletal knight") */
  descriptor: string;

  /** Optional title or epithet */
  title?: string;

  /** Whether this is a named individual or group */
  isGroup: boolean;
}
```

### Transition

Brief narrative connecting two encounter areas.

```typescript
/**
 * Transition description between encounters
 */
export interface Transition {
  /** From encounter sequence number */
  fromSequence: number;

  /** To encounter sequence number */
  toSequence: number;

  /** Transition prose (1-2 sentences) */
  description: string;

  /** Approximate travel time in minutes (narrative, not mechanical) */
  travelMinutes?: number;

  /** Environmental change noted during travel */
  environmentalShift?: string;
}
```

---

## Extended Entities

### Encounter (Extended)

Extensions to the existing `Encounter` interface in `src/models/Encounter.ts`.

```typescript
/**
 * Extended encounter with location and flavor
 */
export interface Encounter {
  // ... existing fields ...

  /** NEW: Specific area details for this encounter */
  area: EncounterArea;

  /** NEW: Read-aloud flavor text */
  flavorText: FlavorText;

  /** NEW: Named entities in this encounter */
  namedEntities: NamedEntity[];

  /** NEW: Transition to next encounter (undefined for last encounter) */
  transitionToNext?: Transition;
}
```

### SessionOutline (Extended)

Extensions to the existing `SessionOutline` interface in `src/models/SessionOutline.ts`.

```typescript
/**
 * Extended session outline with location overview
 */
export interface SessionOutline {
  // ... existing fields ...

  /** NEW: Overall location description */
  locationOverview: LocationOverview;
}
```

---

## Validation Rules

### LocationOverview

| Field | Validation |
|-------|------------|
| name | Required, 3-100 characters, no generic names ("The Dungeon") |
| atmosphere | Required, 20-200 characters |
| environmentalFeatures | Required, 3-5 items |
| dominantSense | Required, valid enum value |

### EncounterArea

| Field | Validation |
|-------|------------|
| name | Required, 3-60 characters, unique within session |
| description | Required, 50-300 characters |
| sensoryDetails | Required, minimum 2 items, different senses |

### FlavorText

| Field | Validation |
|-------|------------|
| text | Required, 50-400 characters, must be second person |
| tone | Required, valid enum value |

### NamedEntity

| Field | Validation |
|-------|------------|
| name | Required, 2-50 characters, not generic pattern |
| category | Required, valid enum value |
| descriptor | Required, 5-100 characters |

### Transition

| Field | Validation |
|-------|------------|
| fromSequence | Required, valid encounter sequence |
| toSequence | Required, fromSequence + 1 |
| description | Required, 20-200 characters |

---

## Anti-Pattern Detection

The naming system should reject names matching these patterns:

```typescript
const GENERIC_NAME_PATTERNS = [
  /^(Fire|Water|Earth|Air|Ice|Lightning)\s+(Elemental|Sprite|Spirit)$/i,
  /^(Guard|Cultist|Bandit|Goblin|Orc)\s*\d*$/i,
  /^(Mr|Mrs|Ms)\.\s+\w+$/i,
  /^[A-Z][a-z]+y$/,  // Diminutive names like "Sparkly", "Frosty"
  /^\w{1,4}$/,       // Single short word names
];

function isGenericName(name: string): boolean {
  return GENERIC_NAME_PATTERNS.some(pattern => pattern.test(name));
}
```

---

## Relationship Diagram

```
SessionOutline
├── locationOverview: LocationOverview
│   └── environmentalFeatures: EnvironmentalFeature[]
└── encounters: Encounter[]
    ├── area: EncounterArea
    │   └── sensoryDetails: SensoryDetail[]
    ├── flavorText: FlavorText
    ├── namedEntities: NamedEntity[]
    └── transitionToNext?: Transition
```

---

## Migration Notes

Existing session generation will need to:

1. Initialize `locationOverview` from theme context
2. Generate `area` for each encounter based on type and phase
3. Generate `flavorText` based on encounter type and area
4. Generate `namedEntities` for combat/roleplay encounters
5. Generate `transitionToNext` for all but the last encounter

Backward compatibility: The markdown output format extends existing sections; no breaking changes to current output consumers.
