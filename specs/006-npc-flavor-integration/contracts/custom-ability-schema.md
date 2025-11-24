# Contract: Custom Ability Schema

**Feature**: 006-npc-flavor-integration
**Date**: 2025-11-23
**Purpose**: Define parsing and integration contract for custom abilities

## CustomAbilityIntegrator Interface

### parseCustomAbilities()

Parses natural language ability descriptions into structured CustomAbility objects.

**Signature**:
```typescript
function parseCustomAbilities(input: string): CustomAbility[];
```

**Input**: Natural language string
```typescript
"fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage; telepathy, 60ft"
```

**Output**: Array of structured abilities
```typescript
[
  {
    type: 'action',
    name: 'Fire Breath',
    range: { value: 30, unit: 'feet', shape: 'cone' },
    savingThrow: { dc: 15, ability: 'dex' },
    damage: { dice: '6d6', type: 'fire' },
    description: '**Fire Breath (Recharge 5-6).** The creature exhales...',
    rawInput: 'fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage'
  },
  {
    type: 'trait',
    name: 'Telepathy',
    description: '**Telepathy.** The creature can magically communicate...',
    rawInput: 'telepathy, 60ft'
  }
]
```

---

## Parsing Rules

### Input Format

**Separator**: Abilities separated by semicolon (`;`) or newline
**Components**: Ability components separated by comma (`,`)

**Recognized Patterns**:

1. **Ability Name** (required, must be first component):
   - Pattern: Any text before first comma
   - Examples: "fire breath", "claw attack", "telepathy"

2. **Range**:
   - Pattern: `\d+\s*ft` or `\d+\s*feet`
   - Examples: "30ft", "60 feet", "120 ft"
   - Special: "touch", "self", "unlimited"

3. **Area Shape**:
   - Pattern: `(cone|line|sphere|cube|cylinder)`
   - Examples: "30ft cone", "60ft line", "20ft sphere"

4. **Saving Throw**:
   - Pattern: `DC\s*\d+\s*(Str|Dex|Con|Int|Wis|Cha)`
   - Examples: "DC 15 Dex save", "DC 20 Con", "DC 13 Wisdom"
   - Note: "save" suffix is optional

5. **Damage**:
   - Pattern: `\d+d\d+(\s*\+\s*\d+)?\s*(damage type)`
   - Dice: "2d6", "1d12+3", "6d10"
   - Type: fire, cold, lightning, poison, acid, thunder, force, necrotic, radiant, psychic, slashing, piercing, bludgeoning
   - Examples: "6d6 fire damage", "2d8+3 piercing", "1d10 cold"

6. **Attack Bonus**:
   - Pattern: `\+\d+\s*to\s*hit`
   - Examples: "+7 to hit", "+10 to hit"

7. **Attack Type**:
   - Pattern: `(melee|ranged|melee or ranged)\s*(weapon\s*)?attack`
   - Examples: "melee weapon attack", "ranged attack", "melee or ranged weapon attack"

### Ability Type Inference

**Action** (default):
- Has damage or attack bonus
- Has range > touch
- Example: "claw attack, +5 to hit, 1d6+3 slashing"

**Trait**:
- No damage, no attack
- Passive or always-active
- Keywords: "telepathy", "darkvision", "immunity", "resistance"
- Example: "telepathy, 60ft"

**Legendary Action**:
- Explicit "legendary" keyword
- Has cost number
- Example: "legendary tail sweep, costs 2 actions, 2d8+4 bludgeoning"

**Bonus Action**:
- Explicit "bonus action" keyword
- Example: "bonus action dash"

**Reaction**:
- Explicit "reaction" keyword
- Has trigger description
- Example: "reaction parry, when hit by melee attack, +3 AC"

### Description Generation

For each parsed ability, generate D&D 5E formatted description:

**Action with Attack**:
```
**{Name}.** *Melee Weapon Attack:* +{bonus} to hit, reach {range} ft., one target. *Hit:* {avg_damage} ({damage_dice}) {damage_type} damage.
```

**Action with Save**:
```
**{Name} (Recharge 5-6).** The creature {action description} in a {range}-foot {shape}. Each creature in that area must make a DC {dc} {ability} saving throw, taking {avg_damage} ({damage_dice}) {damage_type} damage on a failed save, or half as much damage on a successful one.
```

**Trait**:
```
**{Name}.** The creature {trait description}.
```

**Legendary Action**:
```
**{Name} (Costs {cost} Actions).** {action description}
```

---

## Error Handling

### Parsing Errors

**Ambiguous Input**:
```typescript
input: "strange attack thing"
error: CustomAbilityParseError {
  input: "strange attack thing",
  reason: "Could not determine ability type or effects",
  suggestion: "Specify at least one of: damage (e.g., '2d6 fire'), attack bonus (e.g., '+5 to hit'), or ability keyword (e.g., 'telepathy')"
}
```

**Invalid Damage Dice**:
```typescript
input: "fire attack, 3d fire damage"
error: CustomAbilityParseError {
  input: "fire attack, 3d fire damage",
  reason: "Malformed damage dice: '3d'",
  suggestion: "Use format: XdY where X is number of dice and Y is die size. Example: '3d6' means 3 six-sided dice"
}
```

**Invalid Save DC**:
```typescript
input: "poison breath, DC 45 Con save"
error: CustomAbilityParseError {
  input: "poison breath, DC 45 Con save",
  reason: "Save DC out of range: 45 (must be 1-30)",
  suggestion: "D&D 5E save DCs range from 1 to 30. For a challenging save, try DC 20-25"
}
```

### Partial Parsing Success

If some components parse successfully but others fail:
```typescript
input: "fire breath, 30ft cone, DC 15 Dex save, weird damage thing"
result: {
  type: 'action',
  name: 'Fire Breath',
  range: { value: 30, unit: 'feet', shape: 'cone' },
  savingThrow: { dc: 15, ability: 'dex' },
  // damage: undefined (could not parse)
  description: '**Fire Breath.** The creature exhales fire in a 30-foot cone. Each creature in that area must make a DC 15 Dexterity saving throw.',
  rawInput: 'fire breath, 30ft cone, DC 15 Dex save, weird damage thing'
}
warnings: [
  {
    severity: 'warning',
    message: "Could not parse damage from 'weird damage thing'. Expected format: 'XdY damage_type' (e.g., '6d6 fire damage')"
  }
]
```

---

## applyToStatBlock()

Integrates parsed custom abilities into an EnemyStatBlock.

**Signature**:
```typescript
function applyToStatBlock(
  statBlock: EnemyStatBlock,
  customAbilities: CustomAbility[]
): EnemyStatBlock;
```

**Behavior**:

1. **Add to Actions**:
   - Abilities with `type: 'action'` → add to `statBlock.actions`
   - Sort: multiattack first, then attacks, then special abilities

2. **Add to Traits**:
   - Abilities with `type: 'trait'` → add to `statBlock.traits` (if trait section exists) or `statBlock.specialAbilities`

3. **Add to Legendary Actions**:
   - Abilities with `type: 'legendary_action'` → add to `statBlock.legendaryActions`
   - Update legendary action count if needed

4. **Track Custom Abilities**:
   - Store in `statBlock.customAbilities` for regeneration and validation

5. **Update CR Impact**:
   - Custom abilities may affect CR calculation
   - Flag stat block for CR recalculation

**Example**:
```typescript
const statBlock = {
  name: "Fire Drake",
  actions: [
    { name: "Bite", description: "..." },
    { name: "Claw", description: "..." }
  ]
};

const customAbilities = [
  {
    type: 'action',
    name: 'Fire Breath',
    description: '**Fire Breath (Recharge 5-6).** ...'
  }
];

const enhanced = applyToStatBlock(statBlock, customAbilities);
// Result:
// {
//   name: "Fire Drake",
//   actions: [
//     { name: "Bite", description: "..." },
//     { name: "Claw", description: "..." },
//     { name: "Fire Breath", description: "...", custom: true }
//   ],
//   customAbilities: [...]
// }
```

---

## Validation

### Post-Parsing Validation

After parsing, validate each ability:

1. **Required Fields**:
   - Every ability must have `name` and `description`
   - Actions must have at least one effect (damage, attack bonus, or save)

2. **Logical Consistency**:
   - Attack with save DC: warning (unusual, choose attack roll OR save, not both)
   - No range specified for ranged attack: error
   - Negative damage bonus: error

3. **D&D 5E Rules**:
   - Legendary action cost 1-3
   - Save DC 1-30
   - Damage dice valid (1d4, 1d6, 1d8, 1d10, 1d12, 1d20, 1d100)

### Integration Validation

After applying to stat block:

1. **CR Impact**:
   - Calculate expected CR with custom abilities
   - Warn if CR variance > 0.5 from target
   - Display: "Custom abilities increase expected CR from 5 to 6.2 (variance +1.2)"

2. **Action Economy**:
   - If legendary actions added but creature has CR < 5: warning
   - If bonus actions added but no existing bonus actions: info

---

## Testing Requirements

### Unit Tests

1. **Pattern Extraction**: Test each regex pattern individually
2. **Ability Type Inference**: Verify correct type assignment
3. **Description Generation**: Check D&D 5E format compliance
4. **Error Messages**: Validate helpful error text for common mistakes

### Integration Tests

1. **Full Parse Chain**: Input string → parsed abilities → applied to stat block
2. **CR Impact**: Verify CR recalculation with custom abilities
3. **Edge Cases**: Empty input, malformed input, maximum complexity input

---

## Example Inputs

### Simple Attack
```
"claw attack, +5 to hit, 1d6+3 slashing damage"
```

### Area Effect with Save
```
"lightning bolt, 100ft line, DC 13 Dex save, 8d6 lightning damage"
```

### Multiple Abilities
```
"bite, +7 to hit, 2d6+4 piercing;
 claw, +7 to hit, 1d8+4 slashing;
 tail sweep, 10ft radius, DC 15 Str save, 2d8+4 bludgeoning"
```

### Complex Legendary Action
```
"legendary wing attack, costs 2 actions, 15ft radius, DC 17 Dex save, 3d8+5 bludgeoning damage, creatures knocked prone on failed save"
```

### Passive Trait
```
"telepathy, 120ft, can communicate mentally with any creature"
```

---

## Version History

- **v1.0** (2025-11-23): Initial contract definition
