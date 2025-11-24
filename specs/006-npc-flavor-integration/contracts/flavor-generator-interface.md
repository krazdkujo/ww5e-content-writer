# Contract: Flavor Generator Interface

**Feature**: 006-npc-flavor-integration
**Date**: 2025-11-23
**Purpose**: Define the interface contract for the FlavorGenerator service

## Interface

### FlavorGenerator.generate()

Generates flavor elements (appearance, behavior, personality) for an NPC stat block.

**Signature**:
```typescript
class FlavorGenerator {
  async generate(context: FlavorGenerationContext): Promise<FlavorElements>;
}
```

**Input**: `FlavorGenerationContext`
```typescript
interface FlavorGenerationContext {
  statBlock: EnemyStatBlock;
  customAbilities: CustomAbility[];
  customFlavor?: CustomFlavorInput;
  setting?: SettingDocument;
  abilityHints: FlavorHint[];
}
```

**Output**: `FlavorElements`
```typescript
interface FlavorElements {
  appearance?: string;
  behavior?: string;
  personality?: string;
  lairDescription?: string;
  generationMetadata: {
    appearanceSource: 'auto-generated' | 'user-provided' | 'mixed';
    behaviorSource: 'auto-generated' | 'user-provided' | 'mixed';
    personalitySource: 'auto-generated' | 'user-provided' | 'mixed';
  };
}
```

---

## Behavior Specification

### Input Processing

1. **Custom Flavor Precedence**:
   - If `context.customFlavor.appearance` is provided → use verbatim
   - If `context.customFlavor.behavior` is provided → use verbatim
   - If `context.customFlavor.personality` is provided → use verbatim
   - Otherwise → auto-generate with tone from `context.setting`

2. **Ability Hint Integration**:
   - For auto-generated sections, weave `context.abilityHints` into text
   - Example: Hint `{section: 'appearance', keywords: 'smoke, embers'}` → "smoke curls from its nostrils"
   - Hints are suggestions, not requirements (allow natural variation)

3. **Setting Tone Application**:
   - If `context.setting` provided → apply tone to auto-generated sections
   - Gothic tone: dark imagery, ominous descriptions
   - Comedic tone: humorous observations, lighthearted phrasing
   - Neutral tone (default): factual, Player's Handbook style
   - **NEVER** apply tone to user-provided custom flavor

### Output Guarantees

1. **Metadata Accuracy**:
   - `appearanceSource = 'user-provided'` if `customFlavor.appearance` was provided
   - `appearanceSource = 'auto-generated'` if system generated text
   - `appearanceSource = 'mixed'` if system enhanced user text (future feature)

2. **Text Quality**:
   - Auto-generated sections are 2-4 sentences
   - Grammar and spelling are correct
   - Text flows naturally (no template artifacts like "[INSERT NAME]")

3. **Consistency**:
   - Behavior section references abilities from `customAbilities`
   - Appearance reflects mechanical stats (size, type, CR)
   - Personality aligns with intelligence score and alignment

### Error Handling

**Recoverable Errors**:
- Missing ability hints → generate generic flavor
- Invalid setting document → use neutral tone
- Empty custom flavor strings → treat as not provided

**Non-Recoverable Errors**:
- Invalid stat block (null or missing required fields) → throw `InvalidStatBlockError`
- Malformed custom abilities → throw `CustomAbilityError`

---

## Examples

### Example 1: Full Auto-Generation

**Input**:
```typescript
{
  statBlock: {
    name: "Fire Drake",
    size: "Large",
    type: "dragon",
    challengeRating: 5,
    abilityScores: { int: 10, ... }
  },
  customAbilities: [
    {
      type: 'action',
      name: 'Fire Breath',
      damage: { dice: '6d6', type: 'fire' }
    }
  ],
  abilityHints: [
    { section: 'appearance', keywords: 'smoke, embers, heat distortion' }
  ],
  setting: gothicHorrorSetting
}
```

**Output**:
```typescript
{
  appearance: "This large dragon's scales shimmer with an otherworldly crimson glow. Smoke curls from its nostrils with each breath, and the air around it distorts with intense heat. Its eyes burn with an unholy hunger.",
  behavior: "The Fire Drake prefers to incinerate foes from a distance with its devastating breath weapon before closing to melee. When threatened, it circles overhead, unleashing waves of flame upon its enemies.",
  personality: "Cunning and territorial, it guards its hoard with obsessive zeal. It speaks in a deep, rumbling voice that seems to carry the crackle of distant flames.",
  generationMetadata: {
    appearanceSource: 'auto-generated',
    behaviorSource: 'auto-generated',
    personalitySource: 'auto-generated'
  }
}
```

### Example 2: Custom Appearance, Auto-Generated Rest

**Input**:
```typescript
{
  statBlock: { /* ... */ },
  customAbilities: [],
  customFlavor: {
    appearance: "A small, cheerful dragon wearing a tiny wizard hat"
  },
  setting: undefined // neutral tone
}
```

**Output**:
```typescript
{
  appearance: "A small, cheerful dragon wearing a tiny wizard hat", // Verbatim
  behavior: "This dragon is surprisingly friendly and curious...", // Auto-generated
  personality: "Despite its small size, it possesses a keen intellect...", // Auto-generated
  generationMetadata: {
    appearanceSource: 'user-provided',
    behaviorSource: 'auto-generated',
    personalitySource: 'auto-generated'
  }
}
```

### Example 3: All Custom

**Input**:
```typescript
{
  statBlock: { /* ... */ },
  customAbilities: [],
  customFlavor: {
    appearance: "Custom appearance",
    behavior: "Custom behavior",
    personality: "Custom personality"
  },
  setting: gothicHorrorSetting // Ignored for custom text
}
```

**Output**:
```typescript
{
  appearance: "Custom appearance", // Verbatim, no tone applied
  behavior: "Custom behavior",     // Verbatim, no tone applied
  personality: "Custom personality", // Verbatim, no tone applied
  generationMetadata: {
    appearanceSource: 'user-provided',
    behaviorSource: 'user-provided',
    personalitySource: 'user-provided'
  }
}
```

---

## Performance Requirements

- **Execution Time**: < 5 seconds for typical input
- **Memory**: < 50MB additional memory during generation
- **No External I/O**: No network requests, database queries, or file system access (except reading setting document if path provided)

---

## Testing Requirements

### Unit Tests

1. **Custom flavor precedence**: Verify user-provided text is never modified
2. **Ability hint integration**: Check hints appear in auto-generated text
3. **Setting tone application**: Confirm tone affects auto-generated sections only
4. **Metadata accuracy**: Validate source tracking matches actual generation

### Integration Tests

1. **End-to-end generation**: Full context → complete flavor elements
2. **Performance**: Measure execution time < 5 seconds
3. **Error handling**: Invalid inputs produce clear error messages

---

## Version History

- **v1.0** (2025-11-23): Initial contract definition
