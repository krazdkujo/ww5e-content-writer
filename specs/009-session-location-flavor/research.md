# Research: Session Location and Encounter Flavor

**Feature**: 009-session-location-flavor
**Date**: 2025-11-24

## Research Summary

This document consolidates findings for implementing location information and encounter flavor text in the `/dnd-session` command.

---

## 1. Existing Session Generator Architecture

### Decision: Extend existing models rather than replace

**Rationale**: The current `SessionOutline` and `Encounter` models in `src/models/` are well-structured and actively used. Adding new fields maintains backward compatibility and follows the established pattern.

**Current Structure Analysis**:
- `SessionOutline.ts`: Contains encounters[], intensityCurve, resourceManagement, dmNotes
- `Encounter.ts`: Contains sequence, type, title, description, durationMinutes, intensity, phase
- `sessionGenerator.ts`: Orchestrates generation via `generateSessionOutline()` and `formatSessionOutput()`

**Alternatives Considered**:
1. Create entirely new session model - Rejected: Would break existing functionality
2. Wrap existing output with flavor layer - Rejected: Increases complexity, harder to maintain

---

## 2. Location Generation Patterns

### Decision: Use theme-based location templates with contextual variation

**Rationale**: The session design guide emphasizes encounter variety and thematic consistency. Location generation should derive from the session prompt/theme to maintain coherence while providing distinct areas for each encounter.

**Pattern Sources**:
- DMG Chapter 5: Adventure Environments (dungeon, wilderness, urban)
- Session Design Guide Section 4: Encounter Types (combat, skill challenge, roleplay, trap, non-combat)

**Implementation Approach**:
```
1. Extract theme from prompt (existing detectTheme function)
2. Generate overall location from theme + detected setting
3. Generate encounter areas based on encounter type + session phase
4. Ensure sensory detail variety (sight, sound, smell, texture)
```

**Alternatives Considered**:
1. Random location selection from pool - Rejected: Lacks thematic coherence
2. User-specified location list - Rejected: Increases input complexity

---

## 3. Flavor Text Generation Patterns

### Decision: Second-person prose with sensory focus, no mechanical spoilers

**Rationale**: The spec requires "Read Aloud" text that DMs can present directly to players. D&D convention uses second person ("You see...", "The air feels...") for boxed text.

**Best Practices from Published Adventures**:
- Length: 2-4 sentences (avoids player attention drift)
- Perspective: Second person present tense
- Content: Sensory details + emotional/atmospheric cues
- Exclusions: No HP, AC, CR, or explicit threat assessment

**Template Structure**:
```
[Environmental sensory detail]. [Atmospheric/emotional cue]. [Call to action or notable feature].
```

**Example Pattern**:
- Combat: "The chamber opens before you, shadows writhing in the corners. A low growl echoes from the darkness ahead, and the scrape of claws on stone sets your nerves on edge. Something waits in the gloom."
- Roleplay: "The diplomat's study smells of old parchment and pipe smoke. Candlelight flickers across maps and documents scattered across the desk, and the figure behind it regards you with calculating eyes."

**Alternatives Considered**:
1. Third person narration - Rejected: Less immersive, not D&D convention
2. Player-choice prompts - Rejected: Out of scope (session outline, not live play)

---

## 4. Creative Naming Conventions

### Decision: Compound evocative names using nature + role patterns

**Rationale**: The spec explicitly prohibits generic names like "Splash" (water elemental) or "Guard 1". Names should suggest character through metaphor without being cartoonish.

**Naming Patterns by Entity Type**:

| Entity Type | Pattern | Examples |
|-------------|---------|----------|
| Elementals | [Nature Metaphor] + [Title] | "The Drowned Herald", "Cindermaw", "Stoneheart Sentinel" |
| Undead | [Condition] + [Role] | "The Hollow Knight", "Whisperbone", "Lady of the Weeping Veil" |
| Humanoids | [Cultural] + [Role] or epithet | "Vexran the Gilded", "Sister Thornwick", "Iron Marshal Dusk" |
| Beasts/Monsters | [Behavior] + [Feature] | "Shadowstalk", "Frostfang Matron", "The Rust Burrower" |
| Groups | "The" + [Descriptive] + [Noun] | "The Ashen Cloaks", "The Gilded Masks", "Sons of the Broken Crown" |

**Anti-Patterns to Avoid**:
- Single adjective + creature type ("Blue Dragon", "Fire Elemental")
- Numbered designations ("Guard 1", "Cultist A")
- Childish names ("Sparkles", "Mr. Chomps", "Frosty")
- Unpronounceable strings ("Xz'ythl")

**Alternatives Considered**:
1. Name database lookup - Rejected: External dependency, not deterministic
2. User-provided names - Rejected: Increases complexity, conflicts with automation

---

## 5. Transition Description Patterns

### Decision: Brief connective prose focusing on travel and environmental change

**Rationale**: Transitions maintain narrative flow between encounters. They should be short (1-2 sentences) and provide orientation without becoming encounters themselves.

**Pattern**:
```
[Movement/Path] + [Environmental shift] + [Optional foreshadowing]
```

**Examples**:
- "A narrow passage winds deeper into the earth, the air growing colder with each step."
- "Beyond the ruined gate, a cobblestone path leads through overgrown gardens to the manor's main entrance."
- "The sounds of the market fade behind you as you enter the quiet residential district."

**Alternatives Considered**:
1. Detailed travel sequences - Rejected: Slows pacing, out of scope
2. Map-style directions - Rejected: Visual element, not prose output

---

## 6. Integration with Existing Code

### Decision: Add generation steps to existing pipeline, extend output formatter

**Current Pipeline** (`sessionGenerator.ts`):
1. `detectTheme()` - Extract theme from prompt
2. `extractThemeContext()` - Get location/objective hints
3. `selectEncounterTypes()` - Choose encounter variety
4. `buildEncounters()` - Create encounter objects
5. `formatSessionOutput()` - Render to markdown

**Enhanced Pipeline**:
1. `detectTheme()` - (unchanged)
2. `extractThemeContext()` - (unchanged)
3. `generateLocationOverview()` - **NEW**: Create overall setting description
4. `selectEncounterTypes()` - (unchanged)
5. `buildEncounters()` - Extended with area/flavor generation
6. `generateNamedEntities()` - **NEW**: Name creatures/NPCs
7. `generateTransitions()` - **NEW**: Connect encounter areas
8. `formatSessionOutput()` - Extended with location/flavor sections

**Alternatives Considered**:
1. Separate post-processing pass - Rejected: Less efficient, harder to maintain context
2. External flavor service - Rejected: Unnecessary complexity for this feature

---

## 7. Output Format Extensions

### Decision: Add distinct markdown sections for location and flavor

**New Sections**:
```markdown
## Location: [Setting Name]

[Overall location description - atmosphere, history hints, environmental features]

### Environmental Features
- [Feature 1]
- [Feature 2]
- [Feature 3]

---

## Encounters

### 1. [Area Name]

> **Read Aloud**: [Flavor text in second person]

**Type**: [Combat/Skill Challenge/etc.]
**Intensity**: [Low/Medium/High]
[existing mechanical details]

**Transition to next**: [Brief transition description]
```

**Alternatives Considered**:
1. Inline flavor (no distinct sections) - Rejected: Harder for DMs to locate read-aloud text
2. Separate flavor document - Rejected: Fragments session information

---

## Research Findings Summary

| Topic | Decision | Key Rationale |
|-------|----------|---------------|
| Architecture | Extend existing models | Maintain compatibility |
| Location Generation | Theme-based templates | Thematic coherence |
| Flavor Text | Second-person, 2-4 sentences | D&D convention |
| Naming | Compound evocative patterns | Immersion, avoid generics |
| Transitions | Brief connective prose | Narrative flow |
| Integration | Extend existing pipeline | Efficiency |
| Output Format | Distinct markdown sections | DM usability |

All technical context resolved. Proceeding to Phase 1: Data Model and Contracts.
