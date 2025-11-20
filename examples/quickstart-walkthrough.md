# Quickstart Walkthrough: Creating a Gothic Vampire Lord

**Time**: ~10 minutes
**Goal**: Create a vampire lord with gothic horror flavor using the deterministic agent workflow

---

## Prerequisites

```bash
# Install dependencies
npm install

# Verify installation
npm test
```

---

## Step 1: Research the Vampire Entity (2 minutes)

**Command:**
```bash
/dnd.research vampire
```

**What Happens:**
1. Agent searches for "vampire" across all entity categories
2. Finds it in `monsters/` category
3. Fetches from GitHub JSON mirror (or scrapes 5e.tools if needed)
4. Validates JSON against Monster schema
5. Caches to `/sources/5etools/monsters/vampire.json` and `.meta.json`
6. Generates `vampire-research.md` with citations

**Expected Output:**
```
[Research Agent] Searching for: vampire
[Research Agent] Found in category: monsters
[Research Agent] Cache miss - fetching from GitHub...
[Research Agent] Fetched from: https://github.com/ariestae/5etools/.../monsters.json
[Research Agent] Validated schema: Monster v1.0.0
[Research Agent] Cached to: /sources/5etools/monsters/vampire.json
[Research Agent] Metadata written: /sources/5etools/monsters/vampire.meta.json
[Research Agent] Research document: vampire-research.md
[Research Agent] Done! (2.3s)
```

**Verify:**
```bash
# Check cached files exist
ls sources/5etools/monsters/vampire.*

# Check research document
cat vampire-research.md
```

---

## Step 2: Create Base Stat Block (2 minutes)

For this walkthrough, create a simplified vampire lord stat block manually:

**File:** `vampire-lord.md`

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

**Damage Resistances**: necrotic; bludgeoning, piercing, and slashing from nonmagical attacks

**Senses**: darkvision 120 ft., passive Perception 17

**Languages**: the languages it knew in life

## Traits

**Legendary Resistance (3/Day)**: If the vampire fails a saving throw, it can choose to succeed instead.

**Misty Escape**: When it drops to 0 hit points outside its resting place, the vampire transforms into a cloud of mist instead of falling unconscious.

**Regeneration**: The vampire regains 20 hit points at the start of its turn if it has at least 1 hit point and isn't in sunlight or running water.

**Spider Climb**: The vampire can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check.

## Actions

**Multiattack**: The vampire makes two attacks, only one of which can be a bite attack.

**Unarmed Strike**: Melee Weapon Attack: +9 to hit, reach 5 ft., one target. Hit: 8 (1d8 + 4) bludgeoning damage. Instead of dealing damage, the vampire can grapple the target (escape DC 18).

**Bite**: Melee Weapon Attack: +9 to hit, reach 5 ft., one willing creature, or a creature that is grappled by the vampire, incapacitated, or restrained. Hit: 7 (1d6 + 4) piercing damage plus 10 (3d6) necrotic damage. The target's hit point maximum is reduced by an amount equal to the necrotic damage taken.

**Charm**: The vampire targets one humanoid it can see within 30 feet of it. If the target can see the vampire, the target must succeed on a DC 17 Wisdom saving throw or be charmed.

## Legendary Actions

The vampire can take 3 legendary actions, choosing from the options below. Only one legendary action can be used at a time and only at the end of another creature's turn.

**Move**: The vampire moves up to its speed without provoking opportunity attacks.

**Unarmed Strike**: The vampire makes one unarmed strike.

**Bite** (Costs 2 Actions): The vampire makes one bite attack.
```

**Save this file.**

---

## Step 3: Validate Base Content (30 seconds)

**Command:**
```bash
/dnd.validate vampire-lord.md
```

**Expected Output:**
```
[Validation] Reading content: vampire-lord.md
[Validation] Checking citations...
  OK - 1 citation(s) verified
    - /sources/5etools/monsters/vampire.json
[Validation] Checking verification markers...
  OK - No unresolved verification markers
[Validation] Checking mechanical correctness...
  OK - All mechanical values correct
[Validation] Checking cross-references...
  OK - 0 reference(s) validated
[Validation] Summary:
  STATUS: PASSED
  All validation checks passed!
```

---

## Step 4: Apply Gothic Horror Flavor (3 minutes)

**Command:**
```bash
/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md
```

**What Happens:**
1. Reads `vampire-lord.md` and extracts mechanical data
2. Validates source citation points to cached vampire data
3. Reads gothic horror setting document
4. Generates appearance/behavior/lair descriptions with gothic tone
5. Validates all mechanical values remain unchanged
6. Writes `vampire-lord-flavored.md`

**Expected Output:**
```
[Flavor Agent] Reading content: vampire-lord.md
[Flavor Agent] Source citation: /sources/5etools/monsters/vampire.json
[Flavor Agent] Validating mechanical data... OK
[Flavor Agent] Reading setting: examples/settings/gothic-horror.md
[Flavor Agent] Tone: dark, ominous, gothic, dread-filled, macabre
[Flavor Agent] Applying flavor to:
  - Appearance description
  - Behavior notes
  - Lair description
[Flavor Agent] Verifying mechanical data unchanged... OK
[Flavor Agent] Output written: vampire-lord-flavored.md
[Flavor Agent] Done! (3.2s)
```

**Verify:**
```bash
cat vampire-lord-flavored.md
```

**You should see:**
- Gothic appearance description (corpse-pale flesh, burning eyes, aura of dread)
- Behavior notes (master manipulator, savors terror)
- Lair description (shadow and decay, ancient crypts)
- Original stat block preserved exactly

---

## Step 5: Validate Flavored Content (30 seconds)

**Command:**
```bash
/dnd.validate vampire-lord-flavored.md
```

**Expected Output:**
```
[Validation] Reading content: vampire-lord-flavored.md
[Validation] Checking citations...
  OK - 1 citation(s) verified
[Validation] Checking verification markers...
  OK - No unresolved verification markers
[Validation] Checking mechanical correctness...
  OK - All mechanical values correct
[Validation] Checking cross-references...
  OK - 0 reference(s) validated
[Validation] Summary:
  STATUS: PASSED
  All validation checks passed!
```

---

## Step 6: Compare Different Tones (Optional, 3 minutes)

Try the same content with different settings:

**Comedic Version:**
```bash
/dnd.flavor vampire-lord.md --setting examples/settings/comedic-fantasy.md --output vampire-lord-comedy.md
```

**Neutral Version:**
```bash
/dnd.flavor vampire-lord.md --setting examples/settings/neutral.md --output vampire-lord-neutral.md
```

**Compare:**
```bash
# Gothic: "Eyes that burn with unholy crimson hunger"
# Comedic: "Eyes that glow red like a low-battery indicator"
# Neutral: "Eyes glow red, displaying predatory nature"
```

---

## Step 7: Verify Determinism (Optional, 2 minutes)

Run the workflow twice and verify outputs are identical:

```bash
# First run
/dnd.research vampire --force-refetch
/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md --output run1.md

# Second run
/dnd.research vampire --force-refetch
/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md --output run2.md

# Compare hashes
npx tsx -e "
import { compareFileHashes } from './src/utils/hash-compare.js';
const result = await compareFileHashes('run1.md', 'run2.md');
console.log(result.message);
console.log('Hash 1:', result.hash1);
console.log('Hash 2:', result.hash2);
"
```

**Expected:** Hashes match perfectly (deterministic output).

---

## Step 8: Offline Mode (Optional, 1 minute)

Disconnect network and verify everything still works:

```bash
# Disable network (Windows)
ipconfig /release

# Try again
/dnd.research vampire
# Should use cache, no network needed

/dnd.flavor vampire-lord.md --setting examples/settings/gothic-horror.md --output offline-test.md
# Should work perfectly offline

# Re-enable network
ipconfig /renew
```

---

## Complete Workflow Summary

```
5e.tools (web)
    ↓
/dnd.research vampire
    ↓
/sources/5etools/monsters/vampire.json (cached)
/sources/5etools/monsters/vampire.meta.json (metadata)
vampire-research.md (research doc)
    ↓
Create vampire-lord.md manually
    ↓
/dnd.validate vampire-lord.md (verify)
    ↓
/dnd.flavor vampire-lord.md --setting gothic-horror.md
    ↓
vampire-lord-flavored.md (final output)
    ↓
/dnd.validate vampire-lord-flavored.md (verify)
    ↓
git add vampire-lord-flavored.md
git commit (pre-commit hook validates)
    ↓
Version control (reproducible, auditable)
```

---

## Troubleshooting

### "Entity not found"
```
[Research Agent] ERROR: No data found for "vampyr"
```
**Solution:** Check spelling. Entity names must match 5e.tools exactly.

### "Source cache not found"
```
[Flavor Agent] ERROR: Source cache file not found
```
**Solution:** Run `/dnd.research vampire` first to fetch and cache.

### "Mechanical validation errors"
```
[Flavor Agent] ERROR: STR modifier incorrect
```
**Solution:** Fix errors in base stat block before flavoring.

### "Lock timeout"
```
[Research Agent] ERROR: Lock timeout for "vampire"
```
**Solution:** Wait 10 seconds for stale lock expiration, or kill other process.

---

## Next Steps

### Create More Content
```bash
# Research more entities
/dnd.research goblin
/dnd.research fireball --category spells
/dnd.research bag-of-holding --category items

# Create stat blocks
# ... manually create content files ...

# Apply different tones
/dnd.flavor goblin-raider.md --setting comedic-fantasy.md
/dnd.flavor goblin-assassin.md --setting gothic-horror.md
```

### Create Custom Settings
Copy and modify `examples/settings/gothic-horror.md` to create your own campaign tone.

### Set Up Pre-Commit Validation
```powershell
# Install pre-commit hook
Copy-Item .specify\scripts\hooks\pre-commit.ps1 .git\hooks\pre-commit

# Test
git add vampire-lord-flavored.md
git commit -m "Add vampire lord"
# Hook validates automatically
```

---

## Key Takeaways

1. **Always research first** - Cache entities before using them
2. **Validate often** - Use `/dnd.validate` before and after flavoring
3. **Settings are key** - Different settings = different tones for same content
4. **Mechanics preserved** - Flavor never changes game rules
5. **Deterministic** - Same inputs = identical outputs every time
6. **Offline capable** - Works without network after initial fetch
7. **Fully traceable** - Every piece of content cites its source

**Time to first success:** ~10 minutes
**Time for mastery:** ~30 minutes of practice

Enjoy creating immersive, mechanically accurate D&D content!
