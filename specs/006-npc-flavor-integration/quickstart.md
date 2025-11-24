# Quickstart: NPC Flavor Integration

**Feature**: 006-npc-flavor-integration
**Last Updated**: 2025-11-23
**For**: Dungeon Masters using the `/dnd-npc` command

## What's New?

The `/dnd-npc` command now automatically generates narrative flavor text (appearance, behavior, personality) alongside mechanical stat blocks. You can also customize abilities and flavor to create unique NPCs.

### Key Features

1. **Automatic Flavor Generation**: Every NPC includes appearance, behavior, and personality descriptions
2. **Custom Abilities**: Add unique abilities using natural language
3. **Custom Flavor**: Override auto-generated text with your own descriptions
4. **Setting Tone**: Apply campaign-specific tone (Gothic Horror, Lighthearted Fantasy, etc.)
5. **Regeneration**: Modify flavor while preserving mechanical stats

---

## Basic Usage

### Generate NPC with Auto-Flavor

The simplest command now produces a complete, flavorful NPC:

```bash
/dnd-npc --quick --cr 5 --name "Fire Drake"
```

**Output** includes:
- **Appearance**: "This large dragon's scales shimmer with crimson hues. Smoke curls from its nostrils..."
- **Behavior**: "The Fire Drake prefers ranged attacks, using its breath weapon before closing..."
- **Personality**: "Territorial and aggressive, it guards its hoard with fierce determination..."
- **Stat Block**: AC, HP, abilities, actions (as before)

---

## Custom Abilities

Add unique abilities using natural language descriptions.

### Syntax

```bash
--abilities "<ability description>"
```

**Format**: Ability components separated by commas, multiple abilities separated by semicolons

**Components**:
- **Name**: Any descriptive name (e.g., "fire breath", "claw attack")
- **Range**: Number + "ft" (e.g., "30ft", "60 feet")
- **Shape**: cone, line, sphere, cube, cylinder (e.g., "30ft cone")
- **Save**: "DC" + number + ability (e.g., "DC 15 Dex save")
- **Damage**: Dice + type (e.g., "6d6 fire damage")

### Examples

**Single Ability**:
```bash
/dnd-npc --quick --cr 5 --name "Fire Drake" \
  --abilities "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage"
```

**Multiple Abilities**:
```bash
/dnd-npc --quick --cr 7 --name "Shadow Assassin" \
  --abilities "shadow step, 60ft teleport, must be in dim light or darkness; \
               sneak attack, +3d6 damage when target is surprised"
```

**Attack with Bonus**:
```bash
/dnd-npc --quick --cr 3 --name "Ogre Brute" \
  --abilities "crushing blow, +7 to hit, 2d8+4 bludgeoning damage"
```

### What Gets Generated

Custom abilities are:
1. **Added to stat block**: Appear in Actions section with D&D 5E formatting
2. **Referenced in flavor**: Behavior section mentions how abilities are used
3. **Validated for CR**: System warns if abilities cause CR mismatch

---

## Custom Flavor

Override auto-generated flavor with your own text.

### Parameters

- `--appearance "<text>"`: Physical description
- `--flavor "<text>"`: Narrative background (used for behavior/personality)

### Examples

**Custom Appearance Only**:
```bash
/dnd-npc --quick --cr 5 --name "Friendly Dragon" \
  --appearance "A small dragon wearing a colorful wizard hat and reading glasses"
```

Result:
- **Appearance**: Uses your custom text verbatim
- **Behavior**: Auto-generated
- **Personality**: Auto-generated

**Custom Everything**:
```bash
/dnd-npc --quick --cr 5 --name "Mysterious Stranger" \
  --appearance "Cloaked figure, face hidden by deep hood" \
  --flavor "Speaks in riddles, seeks ancient artifacts, distrusts authority"
```

---

## Setting Tone

Apply campaign-specific tone to auto-generated flavor.

### Syntax

```bash
--setting "<path-to-setting-document>"
```

### Example

```bash
/dnd-npc --quick --cr 5 --name "Vampire Lord" \
  --setting "settings/gothic-horror.md"
```

**Effect**:
- **Gothic Horror**: Dark imagery, ominous descriptions
  - Before: "The vampire has pale skin"
  - After: "The vampire's corpse-pale flesh seems to drain light from the air"

**Note**: Setting tone applies ONLY to auto-generated sections, never to your custom text.

---

## Regeneration

Modify an existing NPC's flavor while preserving its mechanical stats.

### Syntax

```bash
/dnd-npc --regenerate <npc-slug> [flavor parameters]
```

### Examples

**Change Flavor Only**:
```bash
/dnd-npc --regenerate fire-drake \
  --flavor "cunning pack hunter who ambushes from above"
```

Result: Same CR, HP, AC, abilities, but updated behavior/personality

**Add Custom Appearance**:
```bash
/dnd-npc --regenerate fire-drake \
  --appearance "scarred and battle-worn from countless fights"
```

Result: New appearance, same mechanics, same auto-generated behavior/personality

**Apply New Setting**:
```bash
/dnd-npc --regenerate fire-drake \
  --setting "settings/lighthearted-fantasy.md"
```

Result: Same mechanics, flavor regenerated with comedic tone

---

## Complete Examples

### Example 1: Basic Party-Scaled NPC with Flavor

Generate a CR-appropriate enemy for a level 5 party:

```bash
/dnd-npc --quick --party-level 5 --party-size 4 --difficulty medium --name "Goblin Shaman"
```

**Output**: Complete NPC with:
- CR 5 stats (auto-calculated from party)
- Appearance, behavior, personality (auto-generated)
- Neutral tone (no setting specified)

### Example 2: Custom Abilities + Auto Flavor

Fire-breathing dragon with custom ability:

```bash
/dnd-npc --quick --cr 8 --name "Young Red Dragon" \
  --abilities "fire breath, 30ft cone, DC 16 Dex save, 10d6 fire damage"
```

**Output**:
- Fire Breath action in stat block
- Appearance mentions "smoke curling from nostrils"
- Behavior describes "prefers to incinerate foes from range"

### Example 3: Full Customization + Setting

Themed vampire with custom flavor and abilities:

```bash
/dnd-npc --quick --cr 10 --name "Count Dracula" \
  --abilities "life drain, +9 to hit, 3d6+4 necrotic damage, regain HP equal to damage dealt; \
               charm, DC 17 Wis save, target charmed for 24 hours" \
  --appearance "Tall and aristocratic with slicked-back hair and piercing red eyes" \
  --flavor "Sophisticated and manipulative, speaks in formal Victorian English" \
  --setting "settings/gothic-horror.md"
```

**Output**:
- Custom appearance used verbatim
- Custom personality incorporated
- Behavior auto-generated with gothic tone, referencing custom abilities
- Life Drain and Charm actions in stat block

### Example 4: Regenerate with New Tone

Change existing NPC from neutral to comedic:

```bash
# Original generation (neutral tone)
/dnd-npc --quick --cr 5 --name "Vampire Spawn"

# Regenerate with comedy
/dnd-npc --regenerate vampire-spawn \
  --setting "settings/comedic-fantasy.md"
```

**Result**: Same mechanical stats, but flavor changes:
- Before: "The vampire's pale skin and red eyes mark it as undead"
- After: "The vampire's complexion suggests a severe vitamin D deficiency, and its eyes glow red like a low-battery indicator"

---

## Tips & Best Practices

### Custom Abilities

1. **Be Specific**: Include all components (range, DC, damage)
   - Good: "fire breath, 30ft cone, DC 15 Dex save, 6d6 fire damage"
   - Bad: "fire breath" (system will guess, may be inaccurate)

2. **Use Standard Dice**: Stick to d4, d6, d8, d10, d12, d20
   - Good: "2d8+3 piercing damage"
   - Bad: "2d7 damage" (d7 doesn't exist in D&D)

3. **Check CR Impact**: Custom abilities may change CR
   - System warns: "Custom abilities increase CR from 5 to 6.2 (variance +1.2)"
   - Adjust abilities or accept variance

### Custom Flavor

1. **Complement Mechanics**: Flavor should align with stats
   - A CR 1 creature shouldn't be described as "godlike and unstoppable"
   - A Small creature shouldn't be described as "towering"

2. **Partial Customization Works**: Mix custom and auto-generated
   - Customize appearance, let system generate behavior/personality
   - Customize personality, let system generate appearance/behavior

3. **Setting Tone Doesn't Affect Custom Text**: Your text stays unchanged
   - If you write "cheerful vampire", gothic setting won't darken it

### Performance

- Total NPC generation: ~60 seconds (including flavor)
- Flavor generation adds ~5 seconds to existing workflow
- Regeneration with same mechanics: ~10 seconds

---

## Common Errors

### "Could not parse damage dice"

**Error**:
```
Could not parse damage from 'weird fire thing'. Expected format: 'XdY damage_type'
```

**Fix**: Use standard damage format
```bash
# Bad
--abilities "fire attack, weird damage"

# Good
--abilities "fire attack, 2d6 fire damage"
```

### "Save DC out of range"

**Error**:
```
Save DC out of range: 45 (must be 1-30)
```

**Fix**: D&D 5E save DCs range from 1-30
```bash
# Bad
--abilities "poison breath, DC 45 Con save"

# Good
--abilities "poison breath, DC 20 Con save"  # High but valid
```

### "Ambiguous ability type"

**Error**:
```
Could not determine ability type or effects for 'strange power'
```

**Fix**: Provide at least one effect (damage, attack bonus, or recognized keyword)
```bash
# Bad
--abilities "strange power"

# Good
--abilities "strange power, +5 to hit, 1d8+2 force damage"
# OR
--abilities "telepathy, 60ft"  # Recognized keyword
```

---

## Validation Warnings

System may produce non-blocking warnings:

### Flavor-Mechanics Mismatch

```
[INFO] Custom ability "Fire Breath" not mentioned in flavor text
  Suggestion: Consider adding narrative hint in appearance or behavior section
```

**Meaning**: Your custom ability isn't referenced in auto-generated flavor
**Action**: Optionally add custom appearance/behavior mentioning the ability

### CR Variance

```
[WARNING] Custom abilities increase expected CR from 5 to 6.2 (variance +1.2)
  Suggestion: Consider adjusting HP, AC, or damage output to match target CR
```

**Meaning**: Custom abilities make NPC stronger than intended CR
**Action**: Accept variance or adjust custom abilities

---

## Next Steps

- **View Generated NPC**: Output file saved to `sources/enemies/<slug>/<slug>-v1.md`
- **Iterate**: Use `--regenerate` to refine flavor or abilities
- **Share**: NPCs are markdown files, easy to share or version control

---

## Need Help?

- **Command Help**: `/dnd-npc --help`
- **Examples**: See `specs/006-npc-flavor-integration/contracts/` for detailed specs
- **Report Issues**: If flavor generation fails or produces unexpected results, check logs and file an issue

---

## Version History

- **v1.0** (2025-11-23): Initial quickstart guide
