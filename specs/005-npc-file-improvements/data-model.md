# Data Model: Enhanced NPC File Naming and CR Documentation

**Feature**: 005-npc-file-improvements
**Date**: 2025-11-20

## Overview

This document defines the data structures required for enhanced NPC file naming and CR documentation. It extends existing `EnemyMetadata` and introduces new `CRDocumentation` model.

## Entities

### CRDocumentation

Structured documentation explaining how Challenge Rating was calculated for an NPC.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `npcName` | `string` | Yes | Name of the NPC this CR documentation is for | Non-empty string |
| `slug` | `string` | Yes | URL-safe slug identifier | Lowercase, hyphens only, matches filename |
| `version` | `number` | Yes | Version number (v1, v2, etc.) | Positive integer >= 1 |
| `assignedCR` | `number` | Yes | Final assigned Challenge Rating | 0-30, supports fractions (0.125, 0.25, 0.5) |
| `calculationMethod` | `'party-based' \| 'direct-cr'` | Yes | How CR was determined | One of two valid values |
| `inputParameters` | `PartyParameters \| DirectCRParameters` | Yes | Input data used for CR calculation | Conditional type based on calculationMethod |
| `referenceCreatures` | `ReferenceCreature[]` | No | Example creatures at same CR | 0-5 creatures recommended 2-3 |
| `abilityBreakdown` | `AbilityContribution[]` | Yes | How each ability influenced CR | At least 1 entry |
| `defensiveCR` | `number` | No | Calculated defensive CR component | 0-30 if using DMG formulas |
| `offensiveCR` | `number` | No | Calculated offensive CR component | 0-30 if using DMG formulas |
| `crVariance` | `number` | No | Difference between offensive and defensive CR | Absolute value |
| `generatedAt` | `string` | Yes | ISO 8601 timestamp of generation | Valid ISO date string |

**State Transitions**: Immutable once generated. New versions create new CRDocumentation instances.

**Relationships**:
- Belongs to exactly one NPC version (1:1 with version file)
- References EnemyMetadata through slug and version number

---

### PartyParameters

Input parameters when using party-based CR calculation.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `partySize` | `number` | Yes | Number of players in party | 1-8 (per spec FR-015) |
| `partyLevel` | `number` | Yes | Average party level | 1-20 (per spec FR-015) |
| `difficulty` | `'easy' \| 'medium' \| 'hard' \| 'deadly'` | Yes | Target encounter difficulty | One of four valid values |
| `calculatedCR` | `number` | Yes | CR calculated from party data | 0-30, result of formula |

**Validation Rules**:
- `partySize` must be between 1 and 8 (inclusive)
- `partyLevel` must be between 1 and 20 (inclusive)
- `calculatedCR` must match DMG XP threshold formulas for given party/difficulty

---

### DirectCRParameters

Input parameters when CR is directly specified.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `specifiedCR` | `number` | Yes | CR value directly provided by user | 0-30 (per spec FR-015) |

**Validation Rules**:
- `specifiedCR` must be between 0 and 30 (inclusive)
- Supports fractional CRs: 0, 1/8 (0.125), 1/4 (0.25), 1/2 (0.5), 1-30

---

### ReferenceCreature

Example creature at the same CR level used as balance benchmark.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `name` | `string` | Yes | Creature name | Non-empty string |
| `source` | `string` | Yes | Source book abbreviation | E.g., "MM", "VGtM", "MTF" |
| `page` | `number` | No | Page number in source | Positive integer |
| `cr` | `number` | Yes | Creature's Challenge Rating | Must match assigned CR |
| `type` | `string` | No | Creature type (humanoid, undead, etc.) | D&D 5E creature type |
| `role` | `'offensive' \| 'defensive' \| 'balanced'` | No | Tactical role classification | For diversity in references |

**Validation Rules**:
- `cr` must exactly match the NPC's assigned CR
- At least name and source required; page number highly recommended

---

### AbilityContribution

Documents how a specific ability influenced the final CR calculation.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `abilityName` | `string` | Yes | Name of the ability | Non-empty string |
| `crImpact` | `number` | Yes | CR adjustment from this ability | Can be negative, typically -2 to +5 |
| `category` | `'offensive' \| 'defensive' \| 'utility'` | Yes | Type of ability contribution | One of three categories |
| `isCustom` | `boolean` | Yes | Whether this is a modified ability | True if derived from existing spell/ability |
| `customDetails` | `CustomAbilityDetails \| null` | Conditional | Details if isCustom=true | Required if isCustom=true, null otherwise |

**Validation Rules**:
- If `isCustom` is true, `customDetails` must be non-null
- If `isCustom` is false, `customDetails` must be null

---

### CustomAbilityDetails

Details about custom abilities modified from existing spells/abilities.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `sourceAbility` | `string` | Yes | Original spell/ability name | Non-empty string |
| `sourceBook` | `string` | Yes | Source book abbreviation | E.g., "PHB", "XGtE" |
| `sourcePage` | `number` | No | Page number in source | Positive integer |
| `modifications` | `string[]` | Yes | List of modifications made | At least 1 modification |
| `modificationExamples` | `string[]` | No | Specific examples (e.g., "damage 6d6→8d6") | Human-readable format |

**Validation Rules**:
- `modifications` array must have at least one entry
- Modifications should describe mechanical changes (damage, range, duration, etc.)

**Example**:
```json
{
  "sourceAbility": "Fireball",
  "sourceBook": "PHB",
  "sourcePage": 241,
  "modifications": [
    "Increased damage from 6d6 to 8d6",
    "Reduced range from 150ft to 120ft"
  ],
  "modificationExamples": [
    "damage 6d6→8d6",
    "range 150ft→120ft"
  ]
}
```

---

### EnemyMetadata (Modified)

Extended to track new file naming and CR documentation files.

**New Fields Added**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `fileNamingVersion` | `'legacy' \| 'slug-prefixed'` | Yes | Which naming convention is used | Defaults to 'slug-prefixed' for new NPCs |
| `migrationStatus` | `'not-started' \| 'in-progress' \| 'completed'` | No | Track migration from legacy naming | Only present during migration |
| `deprecatedFiles` | `string[]` | No | List of deprecated files (e.g., "latest.md") | Array of relative paths |

**Modified Fields**:

| Field | Type | Required | Description | Change |
|-------|------|----------|-------------|--------|
| `versions` | `VersionEntry[]` | Yes | Array of version entries | Extended to include crDocumentationPath |

---

### VersionEntry (Modified)

Extended to track CR documentation file path.

**New Field Added**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `crDocumentationPath` | `string \| null` | No | Path to CR documentation file | Null for versions created before this feature |

**Example**:
```json
{
  "version": 1,
  "createdAt": "2025-11-20T10:30:00Z",
  "filePath": "sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1.md",
  "crDocumentationPath": "sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1-cr.md",
  "input": { ... },
  "output": { ... }
}
```

---

## File Structure Example

```text
sources/enemies/swamp-goblin-shaman/
├── swamp-goblin-shaman-v1.md       # NPC stat block version 1
├── swamp-goblin-shaman-v1-cr.md    # CR documentation for v1
├── swamp-goblin-shaman-v2.md       # NPC stat block version 2
├── swamp-goblin-shaman-v2-cr.md    # CR documentation for v2
├── swamp-goblin-shaman-latest.md   # Symlink/copy to v2
├── latest.md                       # DEPRECATED (migration only)
└── metadata.json                   # Tracks all versions and files
```

**metadata.json**:
```json
{
  "slug": "swamp-goblin-shaman",
  "name": "Swamp Goblin Shaman",
  "fileNamingVersion": "slug-prefixed",
  "migrationStatus": "completed",
  "deprecatedFiles": [],
  "totalVersions": 2,
  "versions": [
    {
      "version": 1,
      "createdAt": "2025-11-20T10:00:00Z",
      "filePath": "sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1.md",
      "crDocumentationPath": "sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v1-cr.md",
      "input": { "partySize": 4, "partyLevel": 5, "difficulty": "medium" },
      "output": { "cr": 5, "hp": 112, "ac": 16 }
    },
    {
      "version": 2,
      "createdAt": "2025-11-20T11:00:00Z",
      "filePath": "sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v2.md",
      "crDocumentationPath": "sources/enemies/swamp-goblin-shaman/swamp-goblin-shaman-v2-cr.md",
      "input": { "specifiedCR": 8 },
      "output": { "cr": 8, "hp": 152, "ac": 17 }
    }
  ]
}
```

---

## Identity & Uniqueness Rules

- **Slug**: Unique identifier per NPC, URL-safe (lowercase, hyphens)
- **Version Number**: Sequential per slug, starts at 1, never reused
- **CR Documentation File**: One per version, named `{slug}-v{version}-cr.md`
- **Latest File**: Exactly one per slug, always points to highest version number

---

## State Lifecycle

### NPC Version Creation
1. Generate NPC stat block
2. Calculate CR (party-based or direct)
3. Create version file: `{slug}-v{version}.md`
4. Generate CR documentation
5. Create CR doc file: `{slug}-v{version}-cr.md`
6. Update `{slug}-latest.md` symlink/copy
7. Update metadata.json with both file paths

### Migration Lifecycle
1. **Initial state**: Old naming (`v1.md`, `latest.md`)
2. **Regeneration trigger**: User creates new version
3. **Dual-file state**: Both old and new naming coexist
4. **Deprecation marking**: `latest.md` added to `deprecatedFiles[]`
5. **Eventual cleanup**: After migration period, remove deprecated files

---

## Validation Schema (Zod)

```typescript
import { z } from 'zod';

const CRValueSchema = z.number().min(0).max(30);

const PartyParametersSchema = z.object({
  partySize: z.number().int().min(1).max(8),
  partyLevel: z.number().int().min(1).max(20),
  difficulty: z.enum(['easy', 'medium', 'hard', 'deadly']),
  calculatedCR: CRValueSchema,
});

const DirectCRParametersSchema = z.object({
  specifiedCR: CRValueSchema,
});

const CustomAbilityDetailsSchema = z.object({
  sourceAbility: z.string().min(1),
  sourceBook: z.string().min(1),
  sourcePage: z.number().int().positive().optional(),
  modifications: z.array(z.string().min(1)).min(1),
  modificationExamples: z.array(z.string()).optional(),
});

const AbilityContributionSchema = z.object({
  abilityName: z.string().min(1),
  crImpact: z.number(),
  category: z.enum(['offensive', 'defensive', 'utility']),
  isCustom: z.boolean(),
  customDetails: z.union([CustomAbilityDetailsSchema, z.null()]),
}).refine(
  (data) => (data.isCustom && data.customDetails !== null) || (!data.isCustom && data.customDetails === null),
  { message: 'customDetails required when isCustom=true, must be null otherwise' }
);

const ReferenceCreatureSchema = z.object({
  name: z.string().min(1),
  source: z.string().min(1),
  page: z.number().int().positive().optional(),
  cr: CRValueSchema,
  type: z.string().optional(),
  role: z.enum(['offensive', 'defensive', 'balanced']).optional(),
});

const CRDocumentationSchema = z.object({
  npcName: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  version: z.number().int().min(1),
  assignedCR: CRValueSchema,
  calculationMethod: z.enum(['party-based', 'direct-cr']),
  inputParameters: z.union([PartyParametersSchema, DirectCRParametersSchema]),
  referenceCreatures: z.array(ReferenceCreatureSchema).max(5).optional(),
  abilityBreakdown: z.array(AbilityContributionSchema).min(1),
  defensiveCR: CRValueSchema.optional(),
  offensiveCR: CRValueSchema.optional(),
  crVariance: z.number().min(0).optional(),
  generatedAt: z.string().datetime(),
});
```
