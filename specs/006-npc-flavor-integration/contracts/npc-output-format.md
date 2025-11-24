# Contract: NPC Output Format

**Feature**: 006-npc-flavor-integration
**Date**: 2025-11-23
**Purpose**: Define markdown output format for NPCs with integrated flavor

## Output Structure

NPCs generated with flavor integration follow this markdown structure:

```markdown
# [NPC Name]

*[Size] [Type], [Alignment]*

## Appearance

[Appearance flavor text - 2-4 sentences describing physical features, distinguishing characteristics]

## Behavior

[Behavior flavor text - 2-4 sentences describing combat tactics, non-combat actions, retreat patterns]

## Personality

[Personality flavor text - 2-4 sentences describing motivations, speech patterns, goals]

## Lair Description

[Optional - only for high-CR creatures or creatures with lairs]

---

**Armor Class** [AC Value]
**Hit Points** [HP Value] ([HP Dice])
**Speed** [Speed Values]

---

| STR | DEX | CON | INT | WIS | CHA |
|:---:|:---:|:---:|:---:|:---:|:---:|
| [Score] ([Mod]) | [Score] ([Mod]) | [Score] ([Mod]) | [Score] ([Mod]) | [Score] ([Mod]) | [Score] ([Mod]) |

---

**Senses** [Senses]
**Languages** [Languages]
**Challenge** [CR] ([XP] XP)

---

## Actions

[Action descriptions in D&D 5E format]

---

## Legendary Actions

[Optional - only if creature has legendary actions]

---

*Template: [Template Name], CR Tables: [Source]*
```

---

## Section Specifications

### Header Section

**NPC Name**:
- Format: `# [Name]`
- Title case
- No emoji or special characters (unless user-specified)

**Type Line**:
- Format: `*[Size] [Type], [Alignment]*`
- Size: Tiny, Small, Medium, Large, Huge, Gargantuan
- Type: aberration, beast, celestial, construct, dragon, elemental, fey, fiend, giant, humanoid, monstrosity, ooze, plant, undead
- Alignment: lawful good, neutral good, chaotic good, lawful neutral, true neutral, chaotic neutral, lawful evil, neutral evil, chaotic evil, unaligned

**Example**:
```markdown
# Ancient Red Dragon

*Gargantuan dragon, chaotic evil*
```

### Flavor Sections

#### Appearance

**Content**:
- Physical description (height, build, coloration)
- Distinguishing features (scars, tattoos, equipment)
- Visual manifestations of abilities (smoke from nostrils for fire breath, glowing eyes for telepathy)

**Length**: 2-4 sentences

**Example**:
```markdown
## Appearance

This gargantuan dragon's scales shimmer with deep crimson hues, each plate as large as a knight's shield. Smoke curls constantly from its nostrils, and the air around it distorts with waves of intense heat. Its eyes burn with an ancient, malevolent intelligence, and its massive wings span over 80 feet when fully extended.
```

#### Behavior

**Content**:
- Combat tactics and preferences
- Use of abilities (when/how abilities are employed)
- Retreat or last-stand behavior
- Non-combat interactions (if intelligent)

**Length**: 2-4 sentences

**Example**:
```markdown
## Behavior

The dragon prefers to incinerate enemies from the air with its devastating breath weapon before closing to melee. It uses its legendary actions to maintain control of the battlefield, often tail-sweeping clustered foes while repositioning for another breath attack. When reduced to below half hit points, it becomes more aggressive, using its frightful presence to scatter weaker opponents before focusing its full fury on the strongest threats.
```

#### Personality

**Content**:
- Motivations and goals
- Speech patterns or communication style
- Emotional disposition (angry, cunning, jovial, melancholic)
- Relationships to others (loner, pack leader, servant)

**Length**: 2-4 sentences

**Example**:
```markdown
## Personality

Ancient and cunning, this dragon has spent millennia accumulating wealth and power. It speaks in a deep, rumbling voice dripping with contempt for lesser beings, though it enjoys verbose monologues about its superiority. Gold is its obsession, and it will negotiate with those who bring sufficient tribute, though it always considers betraying such agreements when convenient.
```

#### Lair Description (Optional)

**When Included**:
- CR >= 5
- Creature type typically has lair (dragon, vampire, lich, beholder, aboleth)
- User requested via setting or custom flavor

**Content**:
- Physical location and environment
- Lair-specific hazards or features
- Strategic advantages the creature gains
- Atmosphere and mood

**Length**: 3-5 sentences

**Example**:
```markdown
## Lair Description

The dragon's lair is a volcanic cavern deep within the mountains, where rivers of molten lava illuminate vast chambers filled with towering piles of gold and treasure. The intense heat makes breathing difficult for non-fire-resistant creatures, and toxic fumes rise from bubbling lava pools. Ancient traps and magical wards protect the approach routes, and the dragon has configured multiple escape tunnels that connect to the deeper underdark. The very walls seem to pulse with malevolent energy, reflecting the dragon's long dominion over this volcanic domain.
```

### Separator Line

**Format**: `---` (three hyphens)
**Purpose**: Visual separation between flavor and mechanics

### Stat Block Section

Follows existing D&D 5E format (no changes from current implementation):

**Core Stats**:
```markdown
**Armor Class** 22 (natural armor)
**Hit Points** 546 (28d20 + 252)
**Speed** 40 ft., climb 40 ft., fly 80 ft.
```

**Ability Scores Table**:
```markdown
| STR | DEX | CON | INT | WIS | CHA |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 30 (+10) | 10 (+0) | 29 (+9) | 18 (+4) | 15 (+2) | 23 (+6) |
```

**Senses and Challenge**:
```markdown
**Senses** blindsight 60 ft., darkvision 120 ft., passive Perception 26
**Languages** Common, Draconic
**Challenge** 24 (62,000 XP)
```

### Actions Section

**Format**:
```markdown
## Actions

***Multiattack.*** The creature makes [number] attacks.

***[Attack Name].*** *[Attack Type]:* +[bonus] to hit, reach [reach] ft., one target. *Hit:* [avg damage] ([damage dice]) [damage type] damage.

***[Special Ability (Recharge X-Y)].*** [Description with save DC and effects]
```

**Custom Abilities Marker**:
Custom abilities (added via `--abilities`) are visually identical to built-in abilities but tracked in metadata.

**Example**:
```markdown
## Actions

***Multiattack.*** The dragon can use its Frightful Presence. It then makes three attacks: one with its bite and two with its claws.

***Bite.*** *Melee Weapon Attack:* +17 to hit, reach 15 ft., one target. *Hit:* 21 (2d10 + 10) piercing damage plus 14 (4d6) fire damage.

***Claw.*** *Melee Weapon Attack:* +17 to hit, reach 10 ft., one target. *Hit:* 17 (2d6 + 10) slashing damage.

***Fire Breath (Recharge 5-6).*** The dragon exhales fire in a 90-foot cone. Each creature in that area must make a DC 24 Dexterity saving throw, taking 91 (26d6) fire damage on a failed save, or half as much damage on a successful one.

***Frightful Presence.*** Each creature of the dragon's choice within 120 feet of it and aware of it must succeed on a DC 21 Wisdom saving throw or become frightened for 1 minute. A creature can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success.
```

### Legendary Actions Section (Optional)

**When Included**: Only if creature has legendary actions

**Format**:
```markdown
## Legendary Actions

The [creature name] can take 3 legendary actions, choosing from the options below. Only one legendary action option can be used at a time and only at the end of another creature's turn. The [creature name] regains spent legendary actions at the start of its turn.

**[Action Name] (Costs [N] Actions).** [Description]
```

**Example**:
```markdown
## Legendary Actions

The dragon can take 3 legendary actions, choosing from the options below. Only one legendary action option can be used at a time and only at the end of another creature's turn. The dragon regains spent legendary actions at the start of its turn.

**Detect.** The dragon makes a Wisdom (Perception) check.

**Tail Attack.** The dragon makes a tail attack.

**Wing Attack (Costs 2 Actions).** The dragon beats its wings. Each creature within 15 feet of the dragon must succeed on a DC 25 Dexterity saving throw or take 17 (2d6 + 10) bludgeoning damage and be knocked prone. The dragon can then fly up to half its flying speed.
```

### Footer Section

**Template Citation**:
```markdown
*Template: [Template Name], CR Tables: [Source Path]*
```

**Example**:
```markdown
*Template: Ancient Dragon, CR Tables: sources/5etools/rules/cr-tables.json*
```

---

## Generation Metadata

Metadata is stored separately in `metadata.json` but not displayed in the markdown:

```json
{
  "version": 1,
  "createdAt": "2025-11-23T12:00:00.000Z",
  "input": {
    "partySize": 6,
    "partyLevel": 15,
    "difficulty": "deadly",
    "customAbilities": "legendary tail sweep, costs 2 actions, 15ft radius, DC 25 Dex save, 2d6+10 bludgeoning",
    "customAppearance": null,
    "customBehavior": null,
    "customPersonality": null,
    "settingPath": "settings/gothic-horror.md"
  },
  "output": {
    "targetCR": 24,
    "actualCR": 24.3,
    "crVariance": 0.3,
    "warningCount": 0,
    "generationTimeMs": 2847,
    "flavorGenerationTimeMs": 312,
    "flavorValidationWarnings": 0
  },
  "flavor": {
    "appearanceSource": "auto-generated",
    "behaviorSource": "auto-generated",
    "personalitySource": "auto-generated",
    "settingApplied": "gothic-horror"
  }
}
```

---

## Validation Rules

### Markdown Compliance

1. **Headings**: All section headings use `##` (level 2)
2. **Emphasis**: Bold (`**text**`) and italic (`*text*`) used correctly
3. **Tables**: Ability score table properly aligned
4. **Lists**: No unintended list formatting

### Content Validation

1. **Flavor Sections**:
   - Appearance, Behavior, Personality are non-empty if auto-generated
   - Text is grammatically correct (basic spell check)
   - No template artifacts remain (`[INSERT NAME]`, `{placeholder}`)

2. **Stat Block**:
   - All required fields present (AC, HP, Speed, Ability Scores, CR)
   - Ability modifiers match scores: `mod = floor((score - 10) / 2)`
   - CR calculation consistent with HP, AC, damage output

3. **Actions**:
   - Attack bonuses calculated correctly
   - Damage averages match dice (e.g., `2d6+3` avg = 10)
   - Save DCs consistent with stats

### Flavor-Mechanics Consistency

1. **Custom Abilities**:
   - Abilities specified via `--abilities` appear in Actions section
   - Abilities are mentioned or implied in Behavior section

2. **Size Consistency**:
   - Flavor text doesn't contradict size (no "towering giant" for Small creatures)

3. **Type Consistency**:
   - Behavior aligns with type (dragons fly, oozes don't strategize)

---

## Display Format

### Console Output During Generation

```
[NPC Generator] Generating Ancient Red Dragon (CR 24)...
[NPC Generator] Calculating target CR from party profile... CR 24
[NPC Generator] Generating stat block... Done (2.1s)
[NPC Generator] Parsing custom abilities... 1 ability parsed
[NPC Generator] Generating flavor text... Done (0.3s)
[NPC Generator] Applying gothic-horror tone...
[NPC Generator] Validating flavor-mechanics consistency... 0 warnings
[NPC Generator] Saving to sources/enemies/ancient-red-dragon/ancient-red-dragon-v1.md... Done

NPC Generation Complete!

Name: Ancient Red Dragon
CR: 24.3 (target: 24.0, variance: +0.3)
File: sources/enemies/ancient-red-dragon/ancient-red-dragon-v1.md
Time: 2.8s (flavor: 0.3s)

Flavor:
  ✓ Appearance: auto-generated (gothic-horror tone)
  ✓ Behavior: auto-generated (gothic-horror tone)
  ✓ Personality: auto-generated (gothic-horror tone)
  ✓ Lair: auto-generated (CR >= 5)

Custom Abilities:
  ✓ Legendary Tail Sweep (legendary action, cost 2)

Balance: ✓ Within target CR range
Warnings: 0
```

### Error Display

```
[NPC Generator] ERROR: Failed to parse custom ability
  Input: "weird fire thing 3d damage"
  Reason: Malformed damage dice: '3d'
  Suggestion: Use format 'XdY' where X is number of dice and Y is die size. Example: '3d6' means 3 six-sided dice

[NPC Generator] Aborting generation. Please fix custom ability syntax and try again.
```

---

## Backward Compatibility

### NPCs Without Flavor

NPCs generated before this feature (without flavor sections) are valid:

```markdown
# Goblin

*Small humanoid, neutral evil*

---

**Armor Class** 15 (leather armor, shield)
**Hit Points** 7 (2d6)
**Speed** 30 ft.

[Rest of stat block...]
```

### Regeneration

NPCs without flavor can be regenerated with flavor:
```bash
/dnd-npc --regenerate goblin --flavor "cowardly pack hunter"
```

Output includes both mechanical stats (from v1) and new flavor sections.

---

## Version History

- **v1.0** (2025-11-23): Initial output format specification
