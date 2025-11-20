# Troubleshooting Guide: WW5E Content Writer

Common issues and solutions for the deterministic D&D content generation system.

---

## Research Agent Issues

### "Entity not found" Error

**Error Message:**
```
[Research Agent] ERROR: No data found for "vampyr" in any category.
Searched categories: monsters, spells, items, classes, races, backgrounds, feats
```

**Cause:** Entity name doesn't match 5e.tools naming conventions.

**Solutions:**
1. Check spelling - entity names must match 5e.tools exactly
2. Try common variations (e.g., "vampire" not "vampyr")
3. Use `--category` flag to narrow search:
   ```bash
   /dnd.research fireball --category spells
   ```
4. Visit 5e.tools directly to verify entity name

---

### "Multiple matches found" Error

**Error Message:**
```
[Research Agent] Multiple matches found for "fighter" in categories: classes, backgrounds
Please specify category with --category flag
```

**Cause:** Entity name exists in multiple categories.

**Solution:** Use the `--category` flag:
```bash
/dnd.research fighter --category classes
```

---

### "Network unavailable" Error

**Error Message:**
```
[Research Agent] ERROR: Cannot fetch data - network unavailable and no local cache found
[Research Agent] Attempted: GitHub API, 5e.tools scraping
```

**Cause:** No internet connection and entity not cached.

**Solutions:**
1. Connect to internet and retry
2. If entity should be cached, check cache directory:
   ```bash
   ls sources/5etools/monsters/
   ```
3. If cache exists but agent doesn't find it, verify file naming:
   - Files should be lowercase with hyphens
   - Example: `vampire-spawn.json` not `Vampire Spawn.json`

---

### "Cache corruption detected" Error

**Error Message:**
```
[Research Agent] ERROR: Cache corruption detected for vampire
Hash mismatch: expected abc123... got def456...
Run /dnd.research vampire --force-refetch to repair
```

**Cause:** Cached JSON file was modified externally or partially written.

**Solutions:**
1. Re-fetch the entity:
   ```bash
   /dnd.research vampire --force-refetch
   ```
2. If corruption persists, manually delete corrupt cache:
   ```bash
   rm sources/5etools/monsters/vampire.json
   rm sources/5etools/monsters/vampire.meta.json
   /dnd.research vampire
   ```

---

### "Lock timeout" Error

**Error Message:**
```
[Research Agent] ERROR: Lock timeout for "vampire"
Another process may be fetching this entity
```

**Cause:** Another agent is currently fetching/writing the same entity, or a previous process crashed leaving a stale lock.

**Solutions:**
1. Wait 10 seconds - stale locks auto-expire
2. If issue persists, manually remove lock file:
   ```bash
   rm sources/5etools/monsters/vampire.json.lock
   ```
3. Check for hung processes:
   ```bash
   # Windows
   tasklist | findstr node

   # Unix
   ps aux | grep node
   ```

---

## Flavor Agent Issues

### "Source cache not found" Error

**Error Message:**
```
[Flavor Agent] ERROR: Source cache file not found
Cited source: /sources/5etools/monsters/vampire.json
Run /dnd.research vampire first
```

**Cause:** Content file cites a source that hasn't been cached locally.

**Solution:** Run research agent first:
```bash
/dnd.research vampire
/dnd.flavor vampire-lord.md --setting gothic-horror.md
```

---

### "Mechanical validation errors" Error

**Error Message:**
```
[Flavor Agent] ERROR: Cannot apply flavor - content has mechanical errors
Errors found:
  - Line 15: CR calculation incorrect (expected 13, got 12)
  - Line 23: Ability modifier incorrect (STR +4 should be +5)
```

**Cause:** Base stat block has incorrect game mechanics.

**Solutions:**
1. Run validation to see all errors:
   ```bash
   /dnd.validate vampire-lord.md
   ```
2. Fix mechanical errors in base file
3. Re-run flavor agent

---

### "Setting document not found" Error

**Error Message:**
```
[Flavor Agent] ERROR: Setting document not found: gothic-horror.md
```

**Cause:** Setting file path is incorrect or file doesn't exist.

**Solutions:**
1. Check file exists:
   ```bash
   ls examples/settings/gothic-horror.md
   ```
2. Use absolute or relative path:
   ```bash
   /dnd.flavor content.md --setting examples/settings/gothic-horror.md
   ```
3. Use provided examples:
   - `examples/settings/gothic-horror.md`
   - `examples/settings/comedic-fantasy.md`
   - `examples/settings/neutral.md`

---

### "Content policy violation" Error

**Error Message:**
```
[Flavor Agent] ERROR: Content policy violation detected
Setting forbids: excessive gore
Violation found in: Bite attack description
```

**Cause:** Generated flavor conflicts with setting's content policy.

**Solutions:**
1. Review setting document's "Forbidden Elements" section
2. Modify setting document to allow content
3. Use different setting document
4. Manually edit flavored output to comply

---

## Validation Agent Issues

### "Citation resolution failed" Error

**Error Message:**
```
[Validation] ERROR: Citation resolution failed
Missing file: /sources/5etools/monsters/vampire-lord.json
Referenced in: vampire-lord.md:3
```

**Cause:** Content cites a source file that doesn't exist.

**Solutions:**
1. Research the cited entity:
   ```bash
   /dnd.research vampire-lord
   ```
2. Update citation to correct path in content file
3. Check for typos in citation path

---

### "CR calculation mismatch" Error

**Error Message:**
```
[Validation] ERROR: CR calculation incorrect
Expected CR: 13 (based on HP, AC, damage, etc.)
Actual CR: 12
```

**Cause:** Challenge Rating doesn't match stat block.

**Solutions:**
1. Use D&D 5E CR calculation rules (DMG p. 274)
2. Check CR calculator tools online
3. Verify with cached source data:
   ```bash
   cat sources/5etools/monsters/vampire.json | grep '"cr"'
   ```

---

### "Ability modifier mismatch" Error

**Error Message:**
```
[Validation] ERROR: Ability modifier incorrect
STR 18 should have modifier +4, found +5
```

**Cause:** Ability modifier calculation wrong: `(score - 10) / 2` rounded down.

**Solution:** Fix modifier:
- STR 18 → +4
- STR 19 → +4
- STR 20 → +5

---

## General Issues

### Installation Failures

**Error:** `npm install` fails with permission errors

**Solutions:**
1. Run as administrator (Windows) or with sudo (Unix)
2. Clear npm cache:
   ```bash
   npm cache clean --force
   npm install
   ```
3. Delete `node_modules` and retry:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

### TypeScript Errors

**Error:** `npm run type-check` reports type errors

**Solutions:**
1. Ensure TypeScript is installed:
   ```bash
   npm install --save-dev typescript
   ```
2. Check Node version (18+ required):
   ```bash
   node --version
   ```
3. Regenerate type definitions:
   ```bash
   npm run type-check
   ```

---

### Playwright Issues

**Error:** Playwright browser not installed

**Solution:** Install Playwright browsers:
```bash
npx playwright install
```

---

### File Permission Errors

**Error:** EACCES or EPERM when writing files

**Solutions:**
1. Check file permissions:
   ```bash
   # Unix
   chmod 644 vampire-lord.md

   # Windows
   icacls vampire-lord.md /grant Everyone:F
   ```
2. Close files in editors before running agents
3. Check antivirus isn't locking files

---

## Performance Issues

### Slow First Fetch

**Symptom:** `/dnd.research` takes 30+ seconds on first run

**Cause:** Playwright needs to launch browser and scrape 5e.tools.

**Expected Behavior:**
- First fetch (no cache): 5-30s
- Subsequent fetches (cached): <100ms

**Solutions:**
1. Use `--category` flag to skip category auto-detection:
   ```bash
   /dnd.research vampire --category monsters
   ```
2. Ensure GitHub fetch is attempted first (faster than scraping)
3. Cache entities during setup to avoid slow fetches during workflow

---

### Memory Issues

**Error:** JavaScript heap out of memory

**Solution:** Increase Node.js memory:
```bash
export NODE_OPTIONS="--max-old-space-size=4096"
npm run type-check
```

---

## Debugging Tips

### Enable Verbose Logging

Set environment variable for detailed logs:
```bash
# Windows PowerShell
$env:DEBUG="*"
/dnd.research vampire

# Unix
DEBUG=* /dnd.research vampire
```

---

### Check Cache Integrity

Manually verify cache file:
```bash
# Check JSON is valid
cat sources/5etools/monsters/vampire.json | npx json

# Check metadata
cat sources/5etools/monsters/vampire.meta.json

# Verify hash
npx tsx -e "
import { readAndHash } from './src/utils/cache.js';
const { content, hash } = await readAndHash('sources/5etools/monsters/vampire.json');
console.log('Hash:', hash);
"
```

---

### Test Determinism

Verify outputs are identical:
```bash
# Run twice
/dnd.flavor content.md --setting gothic.md --output run1.md
/dnd.flavor content.md --setting gothic.md --output run2.md

# Compare hashes
npx tsx -e "
import { compareFileHashes } from './src/utils/hash-compare.js';
const result = await compareFileHashes('run1.md', 'run2.md');
console.log(result.identical ? 'PASS' : 'FAIL', result.hash1, result.hash2);
"
```

---

### Inspect Agent Logs

Agents log with prefixes for easy filtering:
- `[Research Agent]` - Research operations
- `[Flavor Agent]` - Flavor operations
- `[Validation]` - Validation operations
- `[Cache Reader/Writer]` - Cache operations
- `[GitHub Fetcher]` - GitHub API calls
- `[Playwright Scraper]` - Web scraping operations

Filter logs by agent:
```bash
/dnd.research vampire 2>&1 | grep "Research Agent"
```

---

## Getting Help

If issues persist:

1. Check GitHub issues: [repository-url]/issues
2. Review feature spec: `specs/001-deterministic-agents/spec.md`
3. Check agent contracts: `specs/001-deterministic-agents/contracts/`
4. Review data model: `specs/001-deterministic-agents/data-model.md`
5. Report bug with:
   - Error message (full text)
   - Command executed
   - Node version (`node --version`)
   - OS version
   - Relevant log output

---

## Common Patterns

### Fresh Start

Clear all caches and retry:
```bash
rm -rf sources/5etools/*
/dnd.research vampire
```

---

### Force Re-fetch

Bypass cache and fetch fresh data:
```bash
/dnd.research vampire --force-refetch
```

---

### Validate Before Commit

Always run validation before committing:
```bash
/dnd.validate vampire-lord-flavored.md
git add vampire-lord-flavored.md
git commit -m "Add gothic vampire lord"
```

---

**Still having issues?** Check the [Contributing Guide](CONTRIBUTING.md) for development setup details.
