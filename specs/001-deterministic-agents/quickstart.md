# Quickstart Guide: Deterministic Content Agents

**Feature**: 001-deterministic-agents
**Target Users**: Content creators using WW5E Content Writer for D&D 5E content generation
**Time to First Success**: ~5 minutes

---

## What You'll Build

By the end of this quickstart, you'll have:
1. Fetched vampire data from 5e.tools and cached it locally
2. Generated a research document with citations
3. Applied gothic horror flavor to a vampire stat block
4. Validated the final content for mechanical accuracy

**Final Output**: A gothic-flavored vampire lord stat block ready for your campaign

---

## Prerequisites

- Claude Code installed and running
- WW5E Content Writer project cloned
- Internet connection (for initial fetch only)

**Installation Check**:
```bash
# Verify Node.js installed
node --version  # Should be 18.x or later

# Verify project dependencies installed
npm install  # Run from project root
```

---

## Step 1: Research a D&D Entity (2 minutes)

**Goal**: Fetch vampire data from 5e.tools and cache it locally

### Command
```bash
/dnd.research vampire
```

### What Happens
1. Agent searches for "vampire" across all entity categories
2. Finds vampire in `monsters/` category
3. Attempts to fetch from GitHub JSON mirror (fast path)
4. If GitHub unavailable, falls back to Playwright scraping
5. Validates JSON against Monster schema (Zod)
6. Writes `/sources/5etools/monsters/vampire.json`
7. Writes `/sources/5etools/monsters/vampire.meta.json` with hash and metadata
8. Outputs `vampire-research.md` with citations

### Expected Output
```
[Research Agent] Searching for "vampire"...
[Research Agent] Found in category: monsters
[Research Agent] Cache miss - fetching from GitHub...
[Research Agent] Fetched from: https://github.com/ariestae/5etools/.../monsters.json
[Research Agent] Validated schema: Monster v1.0.0
[Research Agent] Cached to: /sources/5etools/monsters/vampire.json
[Research Agent] Metadata written: /sources/5etools/monsters/vampire.meta.json
[Research Agent] Research document: vampire-research.md
[Research Agent] Done! (2.3s)
```

### Verify Success
Check that these files exist:
- `/sources/5etools/monsters/vampire.json` (D&D data)
- `/sources/5etools/monsters/vampire.meta.json` (hash, timestamp, source URL)
- `vampire-research.md` (human-readable summary with citations)

**Open `vampire-research.md`** to see:
- Source citation: `/sources/5etools/monsters/vampire.json`
- Mechanical summary: AC, HP, ability scores, actions
- Lore summary: vampire traits, legendary actions, weaknesses
- Cross-references: spells and abilities referenced by vampire

---

## Step 2: Create a Setting Document (2 minutes)

**Goal**: Define tone guidelines for your campaign

### Create Setting File
**Path**: `settings/gothic-horror.md`

**Content**:
```markdown
# Setting: Gothic Horror

**Tone Descriptors**: dark, ominous, gothic, dread-filled
**Target Audience**: R-rated (mature themes, horror imagery)
**Content Policy**: Graphic violence permitted, no sexual content

## Voice Guidelines

Use language that emphasizes dread, decay, and supernatural menace.

### Examples

**Appearance Descriptions**:
- Use: "Its eyes burn with unholy crimson hunger"
- Avoid: "Its eyes glow red"

**Action Descriptions**:
- Use: "The vampire lunges with predatory grace, fangs bared"
- Avoid: "The vampire attacks"

**Environment Descriptions**:
- Use: "The stench of the grave clings to the air"
- Avoid: "The room smells bad"

## Forbidden Elements

- Campy humor (maintain serious horror tone)
- Overly graphic torture descriptions
- Sexual violence
```

**Save** this file to `settings/gothic-horror.md`

### Why This Matters
The setting document ensures all generated content has consistent tone matching your campaign's identity. Gothic horror campaigns get dark, ominous flavor; comedic campaigns get humorous descriptions.

---

## Step 3: Generate Content with Cached Data (1 minute)

**Goal**: Create a vampire lord stat block using cached data

### Manual Creation (for this quickstart)
Since `/dnd.monster` command isn't implemented yet, create a base stat block manually:

**Path**: `vampire-lord.md`

**Content**:
```markdown
# Vampire Lord

**Source**: /sources/5etools/monsters/vampire.json

## Stat Block

**Armor Class**: 16 (natural armor)
**Hit Points**: 144 (17d8 + 68)
**Speed**: 30 ft.

| STR | DEX | CON | INT | WIS | CHA |
|-----|-----|-----|-----|-----|-----|
| 18 (+4) | 18 (+4) | 18 (+4) | 17 (+3) | 15 (+2) | 18 (+4) |

**Challenge Rating**: 13

## Actions

**Multiattack**: The vampire makes two attacks, only one of which can be a bite attack.

**Unarmed Strike**: Melee Weapon Attack: +9 to hit, reach 5 ft., one target. Hit: 8 (1d8 + 4) bludgeoning damage.

**Bite**: Melee Weapon Attack: +9 to hit, reach 5 ft., one willing creature, or a creature that is grappled by the vampire, incapacitated, or restrained. Hit: 7 (1d6 + 4) piercing damage plus 10 (3d6) necrotic damage.

## Legendary Actions

The vampire can take 3 legendary actions, choosing from the options below. Only one legendary action can be used at a time and only at the end of another creature's turn.

**Move**: The vampire moves up to its speed without provoking opportunity attacks.

**Unarmed Strike**: The vampire makes one unarmed strike.

**Bite** (Costs 2 Actions): The vampire makes one bite attack.
```

**Save** this file to `vampire-lord.md`

---

## Step 4: Apply Flavor (1 minute)

**Goal**: Enhance the stat block with gothic horror tone

### Command
```bash
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md
```

### What Happens
1. Agent reads `vampire-lord.md` and validates mechanical data
2. Agent resolves source citation: `/sources/5etools/monsters/vampire.json`
3. Agent reads `settings/gothic-horror.md` to extract tone guidelines
4. Agent applies gothic flavor to:
   - Appearance description (new section)
   - Behavior notes (new section)
   - Action descriptions (enhanced flavor, mechanics unchanged)
5. Agent verifies all mechanical values unchanged (AC, HP, ability scores, etc.)
6. Agent writes `vampire-lord-flavored.md`

### Expected Output
```
[Flavor Agent] Reading content: vampire-lord.md
[Flavor Agent] Source citation: /sources/5etools/monsters/vampire.json
[Flavor Agent] Validating mechanical data... OK
[Flavor Agent] Reading setting: settings/gothic-horror.md
[Flavor Agent] Tone: dark, ominous, gothic
[Flavor Agent] Applying flavor to:
  - Appearance description
  - Behavior notes
  - Action descriptions
[Flavor Agent] Verifying mechanical data unchanged... OK
[Flavor Agent] Output written: vampire-lord-flavored.md
[Flavor Agent] Done! (3.2s)
```

### Verify Success
**Open `vampire-lord-flavored.md`** to see:
- Original mechanical values preserved exactly (AC 16, HP 144, etc.)
- New "Appearance" section with gothic descriptions
- New "Behavior" section describing vampire tactics and motivations
- Enhanced action descriptions with flavor text
- Setting citation in frontmatter

**Example Flavored Content**:
```markdown
## Appearance

The vampire lord appears as it did in life, save for its corpse-pale flesh and eyes that burn with unholy crimson hunger. An aura of dread clings to it like a burial shroud, and the stench of the grave follows in its wake. Its movements possess a predatory grace that defies the laws of nature.

## Behavior

The vampire lord is a master manipulator and tactician, using its legendary actions to control the battlefield. It prefers to grapple victims before delivering its life-draining bite, savoring the terror in their eyes as it feeds. When threatened, it transforms into mist or flees to its coffin to regenerate.
```

---

## Step 5: Validate Content (30 seconds)

**Goal**: Verify mechanical accuracy and citation integrity

### Command
```bash
/dnd.validate vampire-lord-flavored.md
```

### What Happens
1. Pre-commit hook validates:
   - Source citations resolve to existing files
   - Mechanical values match cached source (AC, HP, ability scores, CR)
   - Ability modifiers calculated correctly: `(score - 10) / 2`
   - Challenge Rating appropriate for stat block
   - No `[NEEDS_VERIFICATION]` markers remain
2. Reports pass/fail with detailed error messages if validation fails

### Expected Output
```
[Validation] Reading content: vampire-lord-flavored.md
[Validation] Checking citations... OK
  - /sources/5etools/monsters/vampire.json exists
[Validation] Checking mechanical data... OK
  - AC: 16 matches source
  - HP: 144 matches source
  - Ability modifiers: all correct
  - CR: 13 matches source
[Validation] Checking cross-references... OK
[Validation] All checks passed!
```

---

## Next Steps

### Explore Different Tones
Create alternative setting documents and apply different flavors:

```bash
# Create comedic setting
# [Create settings/comedic-fantasy.md with humorous tone guidelines]

# Apply comedic flavor
/dnd.flavor vampire-lord.md --setting settings/comedic-fantasy.md --output vampire-lord-comedy.md
```

Compare `vampire-lord-flavored.md` (gothic) vs `vampire-lord-comedy.md` to see tone differences.

### Research More Entities
```bash
# Research spells
/dnd.research fireball

# Research items
/dnd.research bag-of-holding

# Research classes
/dnd.research wizard --category classes
```

### Work Offline
Once cached, all operations work without internet:

```bash
# Disconnect network, then:
/dnd.research vampire  # Uses cache, no network fetch
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md  # All local
```

Deterministic output guaranteed - same inputs produce identical results every time.

---

## Troubleshooting

### "Entity not found" Error
```
[Research Agent] ERROR: No data found for "vampyr"
```

**Solution**: Check spelling. Entity names must match 5e.tools exactly:
```bash
/dnd.research vampire  # Correct
/dnd.research vampyr   # Wrong spelling
```

### "Source cache not found" Error
```
[Flavor Agent] ERROR: Source cache file not found
[Flavor Agent] Cited source: /sources/5etools/monsters/vampire.json
```

**Solution**: Run research agent first to fetch and cache data:
```bash
/dnd.research vampire
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md
```

### "Mechanical validation errors" Error
```
[Flavor Agent] ERROR: Cannot apply flavor - content has mechanical errors
[Flavor Agent] Errors found:
  - Line 15: CR calculation incorrect
```

**Solution**: Fix mechanical errors in base content before applying flavor. Run `/dnd.validate` on the content file to see all errors:
```bash
/dnd.validate vampire-lord.md
# Fix errors listed
/dnd.flavor vampire-lord.md --setting settings/gothic-horror.md
```

### Lock Timeout
```
[Research Agent] ERROR: Lock timeout for "vampire"
```

**Solution**: Another agent is currently fetching the same entity. Wait ~10 seconds for stale lock expiration, or kill the other process.

---

## Architecture Overview

Understanding the workflow helps debug issues:

```
5e.tools (web)
    ↓ /dnd.research vampire
/sources/5etools/monsters/vampire.json (cached)
/sources/5etools/monsters/vampire.meta.json (hash, timestamp)
vampire-research.md (citations)
    ↓ manual or /dnd.monster (future)
vampire-lord.md (base stat block with citation)
    ↓ /dnd.flavor + settings/gothic-horror.md
vampire-lord-flavored.md (final output)
    ↓ /dnd.validate
Pre-commit hooks (citation, mechanical checks)
    ↓ git commit
Version control (reproducible, auditable)
```

**Key Principle**: Fetch once, cache locally, use offline. All subsequent operations deterministic.

---

## Performance Expectations

| Operation | Cached | Uncached |
|-----------|--------|----------|
| `/dnd.research` | <100ms | 2-30s |
| `/dnd.flavor` | 1-3s | N/A |
| `/dnd.validate` | <500ms | N/A |

**First Run** (no cache): 30-35s total
**Subsequent Runs** (cached): 4-5s total

Offline-capable after initial fetch!

---

## Summary

You've learned:
1. Fetch D&D data from 5e.tools and cache locally (`/dnd.research`)
2. Create setting documents for tone guidelines
3. Apply tone-appropriate flavor to content (`/dnd.flavor`)
4. Validate mechanical accuracy (`/dnd.validate`)
5. Work offline with cached data (deterministic, reproducible)

**Philosophy**: Fetch once, cache forever, ensure all content is traceable, repeatable, and mechanically accurate.

---

## Further Reading

- **Full Feature Spec**: [spec.md](./spec.md)
- **Data Model**: [data-model.md](./data-model.md)
- **Research Agent Contract**: [contracts/research-agent.md](./contracts/research-agent.md)
- **Flavor Agent Contract**: [contracts/flavor-agent.md](./contracts/flavor-agent.md)
- **Constitution Principles**: [../../.specify/memory/constitution.md](../../.specify/memory/constitution.md)

---

**Ready to start generating content? Run your first research command!**

```bash
/dnd.research vampire
```
