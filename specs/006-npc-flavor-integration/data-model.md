# Data Model: NPC Flavor Integration

**Feature**: 006-npc-flavor-integration
**Date**: 2025-11-23
**Purpose**: Define data structures for flavor elements, custom abilities, and enhanced NPC entities

## Overview

This document defines the TypeScript interfaces and Zod schemas for flavor integration entities. All models follow existing project conventions and integrate with the current EnemyStatBlock structure.

---

## Core Entities

### 1. CustomAbility

Represents a user-specified ability parsed from natural language input.

**TypeScript Interface**:
```typescript
/**
 * Discriminated union for different ability types
 */
export type CustomAbility =
  | ActionAbility
  | BonusActionAbility
  | ReactionAbility
  | TraitAbility
  | LegendaryActionAbility;

/**
 * Base ability properties
 */
interface BaseAbility {
  /** Ability name (e.g., "Fire Breath") */
  name: string;

  /** Full D&D 5E formatted description */
  description: string;

  /** Original user input for debugging */
  rawInput: string;
}

/**
 * Standard action (main action in combat)
 */
export interface ActionAbility extends BaseAbility {
  type: 'action';
  range?: AbilityRange;
  savingThrow?: SavingThrow;
  damage?: Damage;
  attackBonus?: number;
  attackType?: 'melee' | 'ranged' | 'melee_or_ranged';
}

/**
 * Bonus action (swift secondary action)
 */
export interface BonusActionAbility extends BaseAbility {
  type: 'bonus_action';
  description: string;
}

/**
 * Reaction (triggered action)
 */
export interface ReactionAbility extends BaseAbility {
  type: 'reaction';
  trigger: string;
}

/**
 * Passive trait
 */
export interface TraitAbility extends BaseAbility {
  type: 'trait';
  alwaysActive: boolean;
}

/**
 * Legendary action (powerful creatures only)
 */
export interface LegendaryActionAbility extends BaseAbility {
  type: 'legendary_action';
  cost: number; // Action cost (typically 1-3)
  range?: AbilityRange;
  damage?: Damage;
}

/**
 * Ability range specification
 */
export interface AbilityRange {
  value: number;
  unit: 'feet' | 'touch' | 'self' | 'unlimited';
  shape?: 'cone' | 'line' | 'sphere' | 'cube' | 'cylinder' | 'single_target';
}

/**
 * Saving throw requirement
 */
export interface SavingThrow {
  dc: number;
  ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
  onSuccess?: 'half_damage' | 'no_effect' | 'ends_effect';
}

/**
 * Damage specification
 */
export interface Damage {
  dice: string; // e.g., "6d6", "2d8"
  bonus?: number;
  type: DamageType;
}

export type DamageType =
  | 'slashing'
  | 'piercing'
  | 'bludgeoning'
  | 'fire'
  | 'cold'
  | 'lightning'
  | 'poison'
  | 'acid'
  | 'thunder'
  | 'force'
  | 'necrotic'
  | 'radiant'
  | 'psychic';
```

**Zod Schema**:
```typescript
import { z } from 'zod';

const DamageTypeSchema = z.enum([
  'slashing', 'piercing', 'bludgeoning',
  'fire', 'cold', 'lightning', 'poison', 'acid', 'thunder',
  'force', 'necrotic', 'radiant', 'psychic'
]);

const AbilityRangeSchema = z.object({
  value: z.number().int().min(0),
  unit: z.enum(['feet', 'touch', 'self', 'unlimited']),
  shape: z.enum(['cone', 'line', 'sphere', 'cube', 'cylinder', 'single_target']).optional()
});

const SavingThrowSchema = z.object({
  dc: z.number().int().min(1).max(30),
  ability: z.enum(['str', 'dex', 'con', 'int', 'wis', 'cha']),
  onSuccess: z.enum(['half_damage', 'no_effect', 'ends_effect']).optional()
});

const DamageSchema = z.object({
  dice: z.string().regex(/^\d+d\d+$/),
  bonus: z.number().int().optional(),
  type: DamageTypeSchema
});

const BaseAbilitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  rawInput: z.string()
});

export const ActionAbilitySchema = BaseAbilitySchema.extend({
  type: z.literal('action'),
  range: AbilityRangeSchema.optional(),
  savingThrow: SavingThrowSchema.optional(),
  damage: DamageSchema.optional(),
  attackBonus: z.number().int().optional(),
  attackType: z.enum(['melee', 'ranged', 'melee_or_ranged']).optional()
});

export const CustomAbilitySchema = z.discriminatedUnion('type', [
  ActionAbilitySchema,
  BaseAbilitySchema.extend({ type: z.literal('bonus_action') }),
  BaseAbilitySchema.extend({ type: z.literal('reaction'), trigger: z.string() }),
  BaseAbilitySchema.extend({ type: z.literal('trait'), alwaysActive: z.boolean() }),
  BaseAbilitySchema.extend({
    type: z.literal('legendary_action'),
    cost: z.number().int().min(1).max(3),
    range: AbilityRangeSchema.optional(),
    damage: DamageSchema.optional()
  })
]);
```

**Validation Rules**:
- Name must be non-empty
- Damage dice must match pattern `\d+d\d+` (e.g., "2d6", "1d12")
- Save DC must be 1-30 (D&D 5E standard range)
- Legendary action cost must be 1-3 (per D&D 5E rules)
- Range value must be non-negative

---

### 2. FlavorElements

Container for narrative flavor sections.

**TypeScript Interface**:
```typescript
/**
 * Flavor sections for NPC narrative description
 */
export interface FlavorElements {
  /** Physical description (height, appearance, distinguishing features) */
  appearance?: string;

  /** Combat and non-combat behavior patterns */
  behavior?: string;

  /** Personality traits, motivations, speech patterns */
  personality?: string;

  /** Lair description (for high-CR creatures) */
  lairDescription?: string;

  /** Tags indicating which sections were auto-generated vs. custom */
  generationMetadata: {
    appearanceSource: 'auto-generated' | 'user-provided' | 'mixed';
    behaviorSource: 'auto-generated' | 'user-provided' | 'mixed';
    personalitySource: 'auto-generated' | 'user-provided' | 'mixed';
  };
}
```

**Zod Schema**:
```typescript
export const FlavorElementsSchema = z.object({
  appearance: z.string().optional(),
  behavior: z.string().optional(),
  personality: z.string().optional(),
  lairDescription: z.string().optional(),
  generationMetadata: z.object({
    appearanceSource: z.enum(['auto-generated', 'user-provided', 'mixed']),
    behaviorSource: z.enum(['auto-generated', 'user-provided', 'mixed']),
    personalitySource: z.enum(['auto-generated', 'user-provided', 'mixed'])
  })
});
```

**Validation Rules**:
- All text fields are optional (user may provide partial customization)
- Metadata must indicate source for each section (for validation and debugging)

**State Transitions**:
- Initial: All fields undefined
- User provides custom text → field set, source = 'user-provided'
- System generates text → field set, source = 'auto-generated'
- User provides partial text + system enhances → source = 'mixed'

---

### 3. CustomFlavorInput

User-provided flavor specifications via CLI parameters.

**TypeScript Interface**:
```typescript
/**
 * User input for custom flavor elements
 */
export interface CustomFlavorInput {
  /** Custom appearance description (--appearance parameter) */
  appearance?: string;

  /** Custom behavior description (--flavor parameter with behavior context) */
  behavior?: string;

  /** Custom personality description (--flavor parameter with personality context) */
  personality?: string;

  /** Path to setting document for tone application (--setting parameter) */
  settingPath?: string;
}
```

**Zod Schema**:
```typescript
export const CustomFlavorInputSchema = z.object({
  appearance: z.string().optional(),
  behavior: z.string().optional(),
  personality: z.string().optional(),
  settingPath: z.string().optional()
});
```

**Validation Rules**:
- All fields optional (user can provide none, some, or all)
- Setting path must be valid file path if provided (validated at runtime)

---

### 4. FlavorGenerationContext

Input context for flavor generator service.

**TypeScript Interface**:
```typescript
/**
 * Context for flavor generation
 */
export interface FlavorGenerationContext {
  /** Mechanical stat block to generate flavor for */
  statBlock: EnemyStatBlock;

  /** Custom abilities that should be referenced in flavor */
  customAbilities: CustomAbility[];

  /** User-provided flavor text (takes precedence over auto-generation) */
  customFlavor?: CustomFlavorInput;

  /** Setting document for tone application */
  setting?: SettingDocument;

  /** Flavor hints derived from ability analysis */
  abilityHints: FlavorHint[];
}

/**
 * Hint for incorporating abilities into flavor text
 */
export interface FlavorHint {
  /** Which section to add hint to */
  section: 'appearance' | 'behavior' | 'personality';

  /** Comma-separated keywords to weave into text */
  keywords: string;

  /** Example usage */
  example?: string;
}
```

**Relationships**:
- References existing `EnemyStatBlock` (src/models/EnemyStatBlock.ts)
- References existing `SettingDocument` (src/flavor/setting-parser.ts)
- Contains `CustomAbility[]` (defined above)
- Contains `CustomFlavorInput` (defined above)

---

### 5. Enhanced EnemyStatBlock (Modified)

Extension of existing `EnemyStatBlock` to include flavor sections.

**TypeScript Interface** (additions only):
```typescript
// Existing interface in src/models/EnemyStatBlock.ts
export interface EnemyStatBlock {
  // ... existing fields (name, armorClass, hitPoints, etc.)

  // NEW: Flavor sections
  flavor?: FlavorElements;

  // NEW: Custom abilities added by user
  customAbilities?: CustomAbility[];
}
```

**Migration Notes**:
- Existing stat blocks without flavor are valid (flavor is optional)
- Custom abilities are tracked separately for regeneration
- Flavor metadata enables tracking auto vs. custom sections

---

### 6. ValidationWarning (Extended)

Extension of existing warning type for flavor-specific validations.

**TypeScript Interface** (additions only):
```typescript
// Existing interface in src/models/BalanceWarning.ts
export interface BalanceWarning {
  // ... existing fields

  // NEW: Extended categories for flavor validation
  category:
    | 'non-standard'
    | 'high-variance'
    | 'low-variance'
    | 'flavor-mechanics-mismatch'  // NEW
    | 'flavor-size-contradiction'  // NEW
    | 'ability-parsing-partial';    // NEW
}

/**
 * Specific warning for flavor-mechanics inconsistencies
 */
export interface FlavorValidationWarning extends BalanceWarning {
  category: 'flavor-mechanics-mismatch' | 'flavor-size-contradiction' | 'ability-parsing-partial';
  affectedAbility?: string;
  expectedMention?: string;
  actualText?: string;
}
```

---

### 7. Enhanced EnemyMetadata (Modified)

Extension of metadata to track flavor generation parameters.

**TypeScript Interface** (additions only):
```typescript
// Existing interface in src/models/EnemyMetadata.ts
export interface EnemyMetadata {
  versions: Array<{
    // ... existing fields

    input: {
      // ... existing fields

      // NEW: Track flavor parameters for regeneration
      customAbilities?: string;
      customAppearance?: string;
      customBehavior?: string;
      customPersonality?: string;
      settingPath?: string;
    };

    output: {
      // ... existing fields

      // NEW: Track flavor generation metrics
      flavorGenerationTimeMs?: number;
      flavorValidationWarnings?: number;
    };
  }>;
}
```

**Purpose**: Enables deterministic regeneration with same or modified flavor parameters.

---

## Relationships

```
CustomFlavorInput
       ↓
FlavorGenerationContext ← CustomAbility[]
       ↓
FlavorGenerator.generate()
       ↓
FlavorElements → EnemyStatBlock.flavor
       ↓
EnemyMetadata (tracks parameters)
```

**Data Flow**:
1. User provides `--abilities` → parsed into `CustomAbility[]`
2. User provides `--appearance`, `--flavor` → collected into `CustomFlavorInput`
3. `FlavorGenerator` receives context (stat block, custom abilities, custom flavor, setting)
4. Analyzes abilities → generates `FlavorHint[]`
5. Applies hints + custom flavor + setting tone → produces `FlavorElements`
6. Validates flavor-mechanics consistency → produces `FlavorValidationWarning[]`
7. Merges flavor into `EnemyStatBlock`
8. Saves metadata for regeneration

---

## Example Usage

### Parsing Custom Abilities

```typescript
import { parseCustomAbilities } from '../services/customAbilityIntegrator';

const input = "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage; " +
              "telepathy, 60ft, can communicate mentally";

const abilities = parseCustomAbilities(input);
// Result:
// [
//   {
//     type: 'action',
//     name: 'Fire Breath',
//     range: { value: 30, unit: 'feet', shape: 'cone' },
//     savingThrow: { dc: 15, ability: 'dex' },
//     damage: { dice: '6d6', type: 'fire' },
//     description: '**Fire Breath (Recharge 5-6).** The creature exhales fire in a 30-foot cone. Each creature in that area must make a DC 15 Dexterity saving throw, taking 21 (6d6) fire damage on a failed save, or half as much damage on a successful one.',
//     rawInput: 'fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage'
//   },
//   {
//     type: 'trait',
//     name: 'Telepathy',
//     alwaysActive: true,
//     description: '**Telepathy.** The creature can magically communicate mentally with any creature within 60 feet of it.',
//     rawInput: 'telepathy, 60ft, can communicate mentally'
//   }
// ]
```

### Generating Flavor Elements

```typescript
import { FlavorGenerator } from '../services/flavorGenerator';

const context: FlavorGenerationContext = {
  statBlock: enemyStatBlock,
  customAbilities: parsedAbilities,
  customFlavor: {
    appearance: "A massive red-scaled dragon"
  },
  setting: await loadSetting('gothic-horror.md'),
  abilityHints: [
    { section: 'appearance', keywords: 'smoke, embers, heat distortion', example: 'smoke curls from its nostrils' },
    { section: 'behavior', keywords: 'telepathic, mind reading', example: 'pierces thoughts with its gaze' }
  ]
};

const generator = new FlavorGenerator();
const flavor = await generator.generate(context);
// Result:
// {
//   appearance: "A massive red-scaled dragon with smoke curling from its nostrils...",
//   behavior: "In combat, it prefers to exhale devastating flames before closing to melee...",
//   personality: "Ancient and cunning, it enjoys toying with lesser creatures telepathically...",
//   generationMetadata: {
//     appearanceSource: 'mixed', // User provided + system enhanced
//     behaviorSource: 'auto-generated',
//     personalitySource: 'auto-generated'
//   }
// }
```

### Validating Flavor-Mechanics Consistency

```typescript
import { validateFlavorMechanicsConsistency } from '../flavor/flavor-validator';

const warnings = validateFlavorMechanicsConsistency(statBlock, flavorElements);
// Result:
// [
//   {
//     severity: 'info',
//     category: 'flavor-mechanics-mismatch',
//     message: 'Custom ability "Fire Breath" not mentioned in flavor text',
//     suggestion: 'Consider adding narrative hint in appearance or behavior section',
//     affectedAbility: 'Fire Breath',
//     expectedMention: 'fire breath',
//     actualText: flavorElements.appearance
//   }
// ]
```

---

## Schema Exports

All schemas exported from `src/models/` directory:

```typescript
// src/models/CustomAbility.ts
export {
  CustomAbility,
  ActionAbility,
  BonusActionAbility,
  ReactionAbility,
  TraitAbility,
  LegendaryActionAbility,
  AbilityRange,
  SavingThrow,
  Damage,
  DamageType
};
export { CustomAbilitySchema };

// src/models/FlavorElements.ts
export { FlavorElements };
export { FlavorElementsSchema };

// src/models/CustomFlavorInput.ts
export { CustomFlavorInput };
export { CustomFlavorInputSchema };

// src/models/FlavorGenerationContext.ts
export { FlavorGenerationContext, FlavorHint };

// src/models/EnemyStatBlock.ts (modified)
export { EnemyStatBlock }; // Now includes flavor and customAbilities fields

// src/models/EnemyMetadata.ts (modified)
export { EnemyMetadata }; // Now includes flavor parameters in version history
```

---

## Summary

This data model defines 7 entities (4 new, 3 modified):

**New Entities**:
1. `CustomAbility` - User-specified abilities with natural language parsing
2. `FlavorElements` - Container for narrative flavor sections
3. `CustomFlavorInput` - CLI parameter input for custom flavor
4. `FlavorGenerationContext` - Input context for flavor generator

**Modified Entities**:
5. `EnemyStatBlock` - Add optional flavor and customAbilities fields
6. `BalanceWarning` - Extend categories for flavor validation
7. `EnemyMetadata` - Add flavor parameters to version tracking

All entities integrate seamlessly with existing project structure and follow established conventions (TypeScript interfaces + Zod schemas for validation).
