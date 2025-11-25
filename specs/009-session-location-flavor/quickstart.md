# Quickstart: Session Location and Encounter Flavor

**Feature**: 009-session-location-flavor
**Date**: 2025-11-24

## Overview

This feature enhances `/dnd-session` output with:
- Location overview with atmosphere and environmental features
- Unique area names and descriptions per encounter
- Read-aloud flavor text for DM presentation
- Creative entity names (no generic "Splash" or "Guard 1")
- Transition descriptions between encounters

## Quick Usage

### Basic Generation

```bash
# Standard session with location and flavor
/dnd-session "The party explores a sunken temple to retrieve a cursed artifact"

# With explicit parameters
/dnd-session "Dragon's lair assault" --party-size 5 --party-level 12 --duration 3
```

### Expected Output Structure

```markdown
# Session Outline: The Sunken Temple

**Theme**: The party explores a sunken temple to retrieve a cursed artifact
**Party**: 4 players, level 5
**Duration**: 4 hours

---

## Location: The Drowned Sanctum of Kael'thas

The air hangs thick with moisture and the tang of ancient seawater. Bioluminescent
algae casts an eerie blue-green glow across walls encrusted with barnacles and coral.
What was once a place of worship now belongs to the deep.

### Environmental Features
- **Flooded Passages**: Waist-deep seawater fills the lower corridors (difficult terrain)
- **Coral Growths**: Sharp formations line doorways and pillars
- **Bioluminescent Algae**: Provides dim light but reveals movement
- **Collapsed Sections**: Rubble creates natural chokepoints

---

## Encounters

### 1. The Flooded Antechamber

> **Read Aloud**: You descend worn steps into ankle-deep water, the cold
> seeping through your boots immediately. The chamber stretches before you,
> pillars rising from the murk like the ribs of some drowned leviathan.
> Something splashes in the darkness ahead.

**Type**: COMBAT - Medium
**Intensity**: Low
**Phase**: Opening
**Duration**: 30 min
**CR**: 2

**Named Entities**:
- Tidecaller (water elemental scout)
- The Bloated Congregation (drowned zombies)

**Transition to next**: A waterlogged corridor leads deeper, the water
rising to your waist as the passage descends.

---
[Additional encounters...]
```

## Key Changes from Previous Output

| Before | After |
|--------|-------|
| Generic location hints | Full location overview with atmosphere |
| "The Battle of the Dungeon" | "The Flooded Antechamber" |
| No read-aloud text | 2-4 sentence flavor text per encounter |
| "Water Elemental" | "Tidecaller", "The Drowned Herald" |
| No transitions | Brief connective prose between areas |

## Implementation Files

### New Models

```
src/models/
├── LocationOverview.ts    # Location and area types
├── FlavorText.ts          # Flavor and transition types
└── NamedEntity.ts         # Named entity types
```

### New Services

```
src/services/
├── locationGenerator.ts      # Location/area generation
├── flavorTextGenerator.ts    # Flavor text generation
└── nameGenerator.ts          # Creative naming
```

### Modified Files

```
src/models/
├── Encounter.ts              # Add area, flavorText, namedEntities fields
└── SessionOutline.ts         # Add locationOverview field

src/services/
└── sessionGenerator.ts       # Integrate new generators

src/commands/
└── session.ts                # Update output formatting
```

## Validation Checklist

When testing generated sessions, verify:

- [ ] Location overview includes 3-5 environmental features
- [ ] Each encounter has a unique area name
- [ ] Each encounter has 2-4 sentence flavor text
- [ ] Flavor text uses second person ("You see...")
- [ ] No generic names like "Fire Elemental" or "Guard 1"
- [ ] Transitions connect sequential encounters
- [ ] Sensory details vary (not all sight-based)

## Common Issues

### Generic Names Still Appearing

Check `nameGenerator.ts` validation is running:
```typescript
if (isGenericName(generatedName)) {
  // Regenerate with different pattern
}
```

### Missing Flavor Text

Ensure encounter builder calls flavor generator:
```typescript
const flavorText = generateFlavorText({
  area: encounter.area,
  encounterType: encounter.type,
  phase: encounter.phase,
  intensity: encounter.intensity,
  hasEnemies: encounter.type === 'combat',
});
```

### Duplicate Area Names

Validate uniqueness across session:
```typescript
const areaNames = encounters.map(e => e.area.name);
if (!validateUniqueAreaNames(areaNames)) {
  // Regenerate conflicting areas
}
```

## Dependencies

- Existing `/dnd-session` implementation (spec 008)
- Session design guide (`guides/session-design-guide.md`)
- Existing theme detection and encounter building

## Next Steps

1. Run `/speckit.tasks` to generate implementation tasks
2. Implement models first (LocationOverview, FlavorText, NamedEntity)
3. Implement services (locationGenerator, flavorTextGenerator, nameGenerator)
4. Integrate into sessionGenerator.ts
5. Update output formatting in session.ts
6. Test with various prompts
