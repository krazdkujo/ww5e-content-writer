# Research: Enhanced NPC File Naming and CR Documentation

## 1. CR Calculation Methods in D&D 5E

### Decision: Three-Part CR Calculation System

The system will implement the official D&D 5E DMG (pages 273-283) CR calculation method consisting of:

1. **Defensive CR Calculation**
   - Base CR determined by creature's Hit Points using reference table (DMG p.274)
   - AC adjustment: Move CR up/down by 1 for every 2 points of AC difference from expected AC
   - Effective HP calculation for resistances/immunities: Multiply HP based on CR tier
     - CR 1-4: 2x HP for resistance, 1.5x for limited resistance
     - CR 5-10: 1.5x HP for resistance, 1.25x for limited resistance
     - CR 11-16: 1.25x HP for all resistances
     - CR 17+: 1x HP (resistances less impactful)

2. **Offensive CR Calculation**
   - Base CR determined by Damage Per Round (DPR) using reference table (DMG p.274)
   - Attack bonus adjustment: If attack bonus differs from expected, adjust CR accordingly
   - DPR for variable damage: Calculate average across first 3 rounds of combat (DMG p.278)
   - AOE damage: Assume hitting 2 targets for DPR calculation purposes

3. **Final CR**
   - Average of Defensive CR and Offensive CR, rounded to nearest whole or half CR
   - Document variance between target and final CR for balance warnings

### Party-Based CR Calculation (Encounter Building)

When generating NPCs from party parameters, use DMG encounter building rules:

1. **XP Thresholds by Character Level** (DMG p.82):
   - Easy: 25-75 XP per character level
   - Medium: 50-150 XP per character level
   - Hard: 75-225 XP per character level
   - Deadly: 100-400 XP per character level

2. **Party Size Adjustments**:
   - Fewer than 3 characters: Use next highest multiplier
   - 6 or more characters: Use next lowest multiplier

3. **Encounter Multipliers** (number of creatures):
   - 1 creature: 1x XP
   - 2 creatures: 1.5x XP
   - 3-6 creatures: 2x XP
   - 7-10 creatures: 2.5x XP
   - 11-14 creatures: 3x XP
   - 15+ creatures: 4x XP

4. **CR from Total XP**:
   - Calculate total XP budget for party (size × level × difficulty threshold)
   - Convert XP to CR using standard XP-by-CR table (DMG p.275)
   - Adjusted XP is only for difficulty determination; actual XP awards use base values

### Rationale

This approach follows official D&D 5E rules exactly, ensuring mechanical accuracy and compatibility with published adventures. The three-round DPR calculation handles burst damage (like breath weapons) realistically, and the dual CR system (offensive/defensive) prevents one-dimensional creatures that are either glass cannons or damage sponges.

### Alternatives Considered

- **CR by XP Budget Only**: Simpler but ignores defensive/offensive balance
- **Fixed CR Templates**: Faster but less flexible and doesn't account for custom abilities
- **Playtesting-Based Iterative CR**: Most accurate (DMG recommendation) but requires human testing and multiple iterations

### Sources

- D&D 5E Dungeon Master's Guide pages 273-283 (Monster Creation & CR Calculation)
- D&D 5E Dungeon Master's Guide pages 81-85 (Encounter Building)
- 5e.tools CR Calculator (https://5e.tools/crcalculator.html) - implements DMG rules
- Black Citadel RPG: Challenge Rating 5e Guide
- DM's Workshop: How to Calculate CR

### DMG Reference Tables (Key Data)

**HP by CR** (DMG p.274 excerpt):
- CR 0: 1-6 HP, AC 13
- CR 1/4: 36-49 HP, AC 13
- CR 1: 71-85 HP, AC 13
- CR 3: 131-145 HP, AC 13
- CR 5: 176-190 HP, AC 15
- CR 10: 251-265 HP, AC 17
- CR 20: 461-475 HP, AC 19
- CR 30: 851-865 HP, AC 22

**Damage Per Round by CR** (DMG p.274 excerpt):
- CR 0: 0-1 DPR, +3 attack
- CR 1/4: 3-5 DPR, +3 attack
- CR 1: 9-14 DPR, +3 attack
- CR 3: 21-26 DPR, +4 attack
- CR 5: 33-38 DPR, +6 attack
- CR 10: 63-68 DPR, +7 attack
- CR 20: 132-140 DPR, +12 attack
- CR 30: 230-242 DPR, +16 attack

---

## 2. Reference Creature Selection

### Decision: Iconic, Diverse, Source-Cited References

For each CR level, select 2-3 reference creatures using these criteria:

1. **Diversity in Function**
   - At least one offensive-focused creature (high DPR, lower HP)
   - At least one defensive-focused creature (high HP/AC, lower DPR)
   - One balanced creature if possible

2. **Iconic Recognition**
   - Prefer creatures from Monster Manual (MM) core book
   - Use well-known D&D creatures (Goblins, Owlbears, Beholders, Dragons)
   - Include creatures that exemplify the CR power level

3. **Source Citation Format**
   - Name, Source Book Abbreviation, Page Number
   - Example: "Owlbear (MM p.249)"
   - Common abbreviations: MM (Monster Manual), VGtM (Volo's), MTF (Mordenkainen's)

4. **Data Source**
   - Use 5e.tools monster database or Open5e API for programmatic access
   - Open5e API: `https://api.open5e.com/monsters/?cr={cr}&ordering=name`
   - Filter by creature type if NPC has specific type (humanoid, undead, etc.)

5. **Edge Cases**
   - Very Low CR (0-1/8): May only have 1-2 examples
   - Very High CR (25-30): Limited pool, use all available
   - Fractional CR (1/8, 1/4, 1/2): Essential for low-level encounters

### Example Reference Creature Sets

**CR 1/4**:
- Goblin (MM p.166) - offensive, agile
- Skeleton (MM p.272) - defensive, undead
- Wolf (MM p.341) - pack tactics, beast

**CR 3**:
- Owlbear (MM p.249) - balanced brute
- Veteran (MM p.350) - humanoid martial
- Manticore (MM p.213) - ranged offensive

**CR 13**:
- Beholder (MM p.28) - iconic, spell-like abilities
- Adult Brass Dragon (MM p.105) - legendary actions, breath weapon
- Vampire (MM p.297) - complex abilities, shapeshifting

### Rationale

This selection strategy provides:
- **Balance Context**: Showing both high-offense and high-defense creatures helps DMs understand the NPC's combat role
- **Learning Value**: Iconic creatures are familiar, making it easier to contextualize power level
- **Actionable Benchmarks**: With source citations, DMs can quickly reference full stat blocks for comparison

### Alternatives Considered

- **Single Reference Creature**: Simpler but doesn't show CR range diversity
- **5+ Reference Creatures**: More comprehensive but clutters documentation
- **Algorithmic Selection**: Could prioritize type-matching or ability similarity, but complexity doesn't justify benefit

### Implementation Notes

For creatures with subtypes (e.g., "Young Red Dragon" vs "Ancient Red Dragon"), include the full name to avoid confusion. For creatures with variants, prefer the base version unless the NPC shares specific traits with the variant.

---

## 3. Custom Ability Documentation Format

### Decision: Structured Source-Modification-Impact Format

For abilities modified from existing spells or abilities, use this format:

```markdown
**[Custom Ability Name]**
- **Based on**: [Original Spell/Ability Name] ([Source Book] p.[Page])
- **Modifications**:
  - [Mechanical Change 1]: [Original Value] → [New Value]
  - [Mechanical Change 2]: [Original Value] → [New Value]
  - [Description Change]: [Brief explanation if applicable]
- **CR Impact**: [+/-X] to [Offensive/Defensive/Final] CR
- **Rationale**: [Why this modification was made - optional]
```

### Concrete Example

**Empowered Fireball**
- **Based on**: Fireball (PHB p.241)
- **Modifications**:
  - Damage: 8d6 (28 avg) → 10d6 (35 avg)
  - Range: 150 ft → 120 ft
  - Save DC: 13 → 15
- **CR Impact**: +1 to Offensive CR (DPR increase from 28 to 35)
- **Rationale**: Increased damage for CR 8 spellcaster with reduced range for balance

**Vampiric Strike** (combining two abilities)
- **Based on**: Multiattack (MM general) + Vampiric Touch (PHB p.285)
- **Modifications**:
  - Damage: Longsword 1d8+3 slashing + 2d6 necrotic per hit
  - Healing: Regain HP equal to half necrotic damage dealt
  - Frequency: Once per turn, not concentration spell
- **CR Impact**: +2 to Offensive CR (+12 DPR), +0.5 to Defensive CR (self-healing)
- **Rationale**: Creates a melee threat with sustain for CR 7 undead humanoid

### Rationale

This format balances **detail** (DMs understand exactly what changed) with **readability** (structured sections prevent walls of text). The CR impact section directly ties modifications to balance, helping DMs make informed adjustments.

Key benefits:
- **Transparency**: DMs see exactly how custom abilities differ from source material
- **Verifiability**: Source citations allow DMs to reference original rules
- **Balance Understanding**: CR impact shows how modifications affect encounter difficulty
- **Modification Guidance**: Provides template for DMs to create their own variants

### Alternatives Considered

- **Full Spell/Ability Text**: Too verbose, obscures what actually changed
- **Diff Format** (`- 8d6 damage` `+ 10d6 damage`): Developer-focused, not DM-friendly
- **Narrative Description Only**: Lacks mechanical precision needed for balance
- **Just List Modifications**: Missing context of source material and CR impact

### Edge Cases

- **Multiple Source Abilities Combined**: List all sources in "Based on" section with semicolon separation
- **Original Homebrew Ability**: Use "Based on: Original creation" and explain inspiration/design intent
- **Slight Modifications**: If changes are minor (e.g., just damage die size), can simplify to single-line notation

---

## 4. File Naming Pattern

### Decision: `{slug}-v{number}.md` with `{slug}-latest.md` Convenience Link

All NPC stat block files will follow this pattern:

**Version Files**: `{slug}-v{number}.md`
- Example: `swamp-goblin-shaman-v1.md`, `swamp-goblin-shaman-v2.md`
- Slug: URL-safe identifier (lowercase, hyphens, alphanumeric only)
- Version number: Integer starting at 1, incrementing sequentially

**Latest File**: `{slug}-latest.md`
- Example: `swamp-goblin-shaman-latest.md`
- Always points to/contains the most recent version
- Implementation: Copy of latest version (symlinks not reliably cross-platform)

**CR Documentation**: `{slug}-v{number}-cr.md`
- Example: `swamp-goblin-shaman-v1-cr.md`
- One CR doc per version for historical comparison

### Rationale

#### Self-Documenting Filenames
The primary benefit is **context-free identification**:
- DM doesn't need to remember which folder contains which NPC
- File search (Ctrl+P, Spotlight, grep) finds specific NPCs instantly
- Backup/export operations maintain context even outside folder structure
- Multiple NPCs in a single view (e.g., file explorer, IDE) are distinguishable

#### Consistency with Version Control Conventions
This pattern mirrors successful versioning systems:
- **Git Tags**: `v1.0.0`, `v2.0.0` with tag names like `project-v1.0.0`
- **npm Packages**: `package@1.0.0` format in package.json and lockfiles
- **Docker Images**: `image:v1` combining name and version

#### Searchability
- Glob patterns: `**/swamp-goblin-shaman-v*.md` finds all versions of specific NPC
- Search tools: `grep -r "Swamp Goblin" *.md` finds relevant files
- Filesystem sorting: Alphabetical sort groups NPC versions together

#### Human Readability
- No need to parse folder names or metadata to identify files
- Filename alone tells you: what (NPC name), which (version), type (stat block vs CR doc)

### Alternatives Considered

#### `v{number}-{slug}.md` (Version First)
- **Rejected**: Breaks alphabetical sorting by NPC name
- All v1 files would group together across different NPCs
- DMs typically think "I want the Goblin Shaman" not "I want version 2 of something"

#### `{slug}/{version}.md` (Separate Version Folder)
- **Rejected**: Requires extra folder structure, less flexible
- Makes glob patterns more complex
- Doesn't solve the "version file named v1.md" problem

#### `{slug}.v{number}.md` (Dot Separator)
- **Considered**: Reads like file extensions (e.g., `file.txt.backup`)
- **Rejected**: Hyphen separator is more natural for multi-word slugs like `swamp-goblin-shaman`

#### No Version Number in Filename
- **Rejected**: Doesn't solve the core problem of self-documenting files
- DMs still need to open files or check metadata to know what they're looking at

### Migration Compatibility

The pattern maintains compatibility with existing system:
- Old files (`v1.md`, `v2.md`, `latest.md`) remain valid
- New generations use new pattern
- Metadata.json tracks both old and new filename formats
- No breaking changes to existing NPC references

### Technical Constraints

**Filesystem Limits**:
- Windows max path: 260 characters (260 char limit can be disabled on modern Windows 10/11)
- Max filename: 255 characters on most systems
- Slug generation must account for length to ensure `{slug}-v{number}-cr.md` stays under limit
- Recommendation: Cap slugs at 100 characters, leaving room for `-v999-cr.md` suffix

**Cross-Platform Compatibility**:
- Hyphens work on all operating systems (unlike spaces, which require escaping)
- Lowercase prevents case-sensitivity issues (Windows case-insensitive, Linux case-sensitive)
- No special characters that require escaping in shells

---

## 5. Migration Strategy

### Decision: Gradual Migration with Dual-File Support and Metadata Tracking

The system will handle the transition from `latest.md` to `{slug}-latest.md` using a three-phase approach:

#### Phase 1: Dual-File Creation (Immediate)

When generating or regenerating an NPC:

1. **Create new format files**:
   - `{slug}-v{number}.md` for stat block
   - `{slug}-v{number}-cr.md` for CR documentation
   - `{slug}-latest.md` pointing to current version

2. **Maintain backward compatibility**:
   - If `latest.md` exists, keep it alongside `{slug}-latest.md`
   - Both files receive updates during regeneration
   - No deletion or renaming of old files yet

3. **Update metadata.json**:
   - Add `deprecatedFiles` array listing `latest.md` as deprecated
   - Track both old and new filename formats in version history
   - Include `migrationStatus: "dual-support"` flag

**Example metadata.json**:
```json
{
  "name": "Swamp Goblin Shaman",
  "slug": "swamp-goblin-shaman",
  "latestVersion": 2,
  "migrationStatus": "dual-support",
  "deprecatedFiles": ["latest.md", "v1.md", "v2.md"],
  "versions": [
    {
      "version": 1,
      "filePath": "C:\\...\\swamp-goblin-shaman\\swamp-goblin-shaman-v1.md",
      "crDocPath": "C:\\...\\swamp-goblin-shaman\\swamp-goblin-shaman-v1-cr.md",
      "legacyFilePath": "C:\\...\\swamp-goblin-shaman\\v1.md"
    },
    {
      "version": 2,
      "filePath": "C:\\...\\swamp-goblin-shaman\\swamp-goblin-shaman-v2.md",
      "crDocPath": "C:\\...\\swamp-goblin-shaman\\swamp-goblin-shaman-v2-cr.md",
      "legacyFilePath": "C:\\...\\swamp-goblin-shaman\\v2.md"
    }
  ]
}
```

#### Phase 2: Deprecation Warnings (After Adoption)

After 30 days or when 80% of active NPCs have been regenerated:

1. **Add deprecation notices**:
   - Insert HTML comment at top of `latest.md`: `<!-- DEPRECATED: Use {slug}-latest.md instead -->`
   - Log warning when system reads deprecated files
   - Update README/documentation to recommend new format

2. **Provide migration utility** (optional):
   - CLI command: `/dnd-npc-migrate [slug]` to manually migrate specific NPC
   - Batch command: `/dnd-npc-migrate --all` to migrate all NPCs in sources/enemies/
   - Migration creates new files, marks old as deprecated, doesn't delete yet

#### Phase 3: Cleanup (After Extended Period)

After 90 days or when 100% of NPCs show `migrationStatus: "complete"`:

1. **Remove deprecated files**:
   - Delete `latest.md`, `v1.md`, `v2.md`, etc. from NPC folders
   - Keep only `{slug}-v{number}.md` and `{slug}-latest.md` files
   - Remove `deprecatedFiles` array from metadata.json
   - Set `migrationStatus: "complete"`

2. **Update metadata** to remove legacy tracking:
   - Remove `legacyFilePath` fields from version history
   - Simplify schema since only new format exists

### Rationale

This gradual approach follows the **Expand-Migrate-Contract** pattern used in database migrations:

1. **Expand**: Add new file format alongside old (Phase 1)
2. **Migrate**: Gradually update references and add deprecation notices (Phase 2)
3. **Contract**: Remove old format after full transition (Phase 3)

**Key Benefits**:
- **Zero Breaking Changes**: Existing references to `latest.md` continue working during transition
- **Observable Progress**: Metadata tracks migration status for each NPC
- **Rollback Safety**: Old files remain until explicitly cleaned up
- **User Control**: DMs can trigger migration manually or wait for automatic regeneration

**Risk Mitigation**:
- **Read-Only Files**: If `latest.md` is read-only, log error but continue (don't block generation)
- **Conflicting Versions**: If `latest.md` and `{slug}-latest.md` point to different versions, trust `{slug}-latest.md` and log warning
- **Partial Migration**: Some NPCs may never be regenerated; manual cleanup command handles these edge cases

### Alternatives Considered

#### Immediate Rename (Big Bang Migration)
- **Rejected**: High risk of breaking external tools or user scripts that reference old filenames
- No rollback path if issues discovered

#### Permanent Dual-Format Support
- **Rejected**: Adds complexity forever to support legacy format
- Confuses new users who see two "latest" files

#### Symlink-Based Latest File
- **Rejected**: Windows symlinks require admin privileges or developer mode
- Cross-platform compatibility issues (Git on Windows may not handle symlinks well)

### Cleanup Triggers

**Time-Based** (Recommended):
- 90 days after feature deployment
- Provides sufficient time for users to regenerate NPCs organically

**Usage-Based**:
- When `migrationStatus: "complete"` for all NPCs in a project
- Triggered by explicit user command: `/dnd-npc-cleanup-legacy`

**Version-Based**:
- When project upgrades to v2.0.0 (breaking change window)
- Documented in CHANGELOG as removal of legacy file format support

### Implementation Notes

1. **Atomic File Operations**:
   - Write to temporary file first, then rename (atomic on most filesystems)
   - If write fails for `{slug}-latest.md`, don't delete `latest.md`

2. **Error Handling**:
   - Log migration errors but don't block NPC generation
   - If cleanup fails, mark NPC as `migrationStatus: "failed"` for manual intervention

3. **User Communication**:
   - Log migration status during NPC generation: `[Migration] Created swamp-goblin-shaman-latest.md, keeping latest.md for compatibility`
   - When reading deprecated file: `[Warning] Reading deprecated latest.md, consider regenerating NPC`

---

## 6. Summary and Recommendations

### Implementation Priority

1. **High Priority (MVP)**:
   - Implement official DMG CR calculation formulas (defensive, offensive, final)
   - Generate `{slug}-v{number}.md` version files with self-documenting names
   - Create `{slug}-latest.md` convenience links
   - Implement basic CR documentation with Summary and Input Parameters sections

2. **Medium Priority (V1.1)**:
   - Add reference creature selection from 5e.tools/Open5e API
   - Implement full custom ability documentation format with source citations
   - Add migration support for existing NPCs (dual-file creation)

3. **Low Priority (Future Enhancements)**:
   - Manual migration utility (`/dnd-npc-migrate`)
   - Automated cleanup of deprecated files after 90-day period
   - Enhanced CR documentation with ability-by-ability breakdown using DMG tables

### Data Requirements

**Required Integrations**:
- 5e.tools monster database or Open5e API access for reference creatures
- DMG reference tables (HP by CR, DPR by CR, AC by CR, Attack Bonus by CR) - hardcode these as JSON constants

**Required Metadata**:
- Track `migrationStatus` per NPC
- Store `deprecatedFiles` array during transition
- Link CR documentation path to version in metadata.json

### Testing Recommendations

1. **CR Calculation Accuracy**:
   - Test against published monsters with known CRs (Goblin CR 1/4, Beholder CR 13)
   - Verify defensive/offensive CR calculations match DMG expectations
   - Test edge cases: CR 0, fractional CRs (1/8, 1/4, 1/2), CR 30

2. **File Naming**:
   - Generate NPC with very long name (test slug truncation)
   - Generate multiple versions of same NPC (v1, v2, v3)
   - Verify `{slug}-latest.md` always points to newest version

3. **Migration**:
   - Generate NPC with old system, regenerate with new system
   - Verify both `latest.md` and `{slug}-latest.md` exist
   - Test cleanup command removes only deprecated files

4. **CR Documentation**:
   - Verify all required sections present (Summary, Input Parameters, Reference Creatures, Ability Breakdown)
   - Test with party-based generation vs. direct CR specification
   - Verify custom ability format includes source citations

### Open Questions for Implementation

1. Should reference creatures be cached locally or fetched on-demand from API?
2. How should the system handle NPCs with CR > 25 where reference creatures are limited?
3. Should CR documentation be human-editable (allowing DM notes) or regenerated each time?
4. What's the format for displaying ability contributions: table, bulleted list, or narrative?

---

## References

### Official D&D 5E Sources
- **Dungeon Master's Guide (2014)**: Pages 273-283 (Monster Creation), Pages 81-85 (Encounter Building)
- **Monster Manual (2014)**: Reference creatures and stat blocks

### Online Resources
- **5e.tools CR Calculator**: https://5e.tools/crcalculator.html
- **Open5e API**: https://api.open5e.com/monsters/
- **5e.tools Monster Database**: https://github.com/ariestae/5etools/tree/master/data/bestiary

### Articles and Guides
- Black Citadel RPG: "What is Challenge Rating in 5e + How to Easily Calculate It"
- DND Lounge: "How To Calculate Challenge Rating In 5e [DnD Quick Guide]"
- Dungeon Mastering: "How To Calculate Challenge Rating 5e D&D"
- DM Dave: "A Quick Primer on Encounter Mathematics"

### File Naming and Migration
- Princeton University Records Management: "File Naming Conventions and Version Control"
- DATACC: "Naming files and managing versions: good habits"
- PlanetScale: "Backward compatible database changes"
- Thorben Janssen: "Update your Database Schema Without Downtime"
- OpenStack: "DBMigrationBestPractices"
