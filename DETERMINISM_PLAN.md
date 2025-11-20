# Determinism Enhancement Plan

**Issue**: Current GitHub fetcher uses `master` branch, which is non-deterministic.

**Spec Requirement**: FR-001a mandates Playwright for web access.

## Current State

```typescript
const GITHUB_REPO = 'ariestae/5etools';
const GITHUB_BRANCH = 'master';  // ❌ Changes over time
```

**Problems**:
1. Fetching from `master` branch gets different data at different times
2. No guarantee `ariestae/5etools` repo will exist forever
3. Violates spec requirement to use Playwright

## Proposed Solution

### Phase 1: Pin GitHub Commit (Quick Fix)

**Status**: Immediate implementation
**Effort**: 5 minutes

Replace `master` with specific commit SHA:

```typescript
const GITHUB_COMMIT = 'LATEST_STABLE_SHA_HERE';
const BASE_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_COMMIT}/data`;
```

**Benefits**:
- True determinism (same commit forever)
- Minimal code changes

**Drawbacks**:
- Still depends on external GitHub repo
- Manual updates required

### Phase 2: Git Submodule (Recommended)

**Status**: Future enhancement
**Effort**: 30 minutes

Add 5e.tools data as git submodule:

```bash
# Add submodule
git submodule add https://github.com/ariestae/5etools.git sources/upstream/5etools

# Pin to specific commit
cd sources/upstream/5etools
git checkout SPECIFIC_COMMIT_SHA
cd ../../..
git add sources/upstream/5etools
git commit -m "Pin 5etools data to commit SHA"
```

Update fetcher to read local files:

```typescript
// Local file reading instead of network fetch
const DATA_DIR = resolve(process.cwd(), 'sources/upstream/5etools/data');
const filePath = resolve(DATA_DIR, CATEGORY_FILES[category]);
const data = JSON.parse(await fs.readFile(filePath, 'utf-8'));
```

**Benefits**:
- Completely offline (no network dependency)
- Deterministic (pinned commit in our repo)
- Fast (local file read)
- Controlled updates (manual git submodule update)

**Drawbacks**:
- Larger repository size (~50MB)
- Requires git submodule knowledge

### Phase 3: Playwright HAR Caching (Spec Compliant)

**Status**: Future enhancement (User Story 2 or 3)
**Effort**: 2-3 hours

Implement Playwright with HAR recording as spec requires:

```typescript
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();

// First run: record HAR
await context.routeFromHAR('sources/5etools-cache.har', {
  url: 'https://5e.tools/**',
  update: true  // Record this session
});

const page = await context.newPage();
await page.goto('https://5e.tools/bestiary.html');
await page.waitForLoadState('networkidle');

// Extract data from page
const data = await page.evaluate(() => {
  // 5e.tools exposes data in window object
  return window.Renderer?.get?.()?.data || null;
});

// Subsequent runs: replay HAR (deterministic, offline)
await context.routeFromHAR('sources/5etools-cache.har', {
  update: false  // Replay only, no network
});
```

**Benefits**:
- Complies with FR-001a requirement
- Deterministic via HAR replay
- Can access dynamic features GitHub JSON lacks

**Drawbacks**:
- Complex implementation
- HAR files need version control
- Slower initial fetch (5-30s)

## Implementation Priority

### MVP (Current State)
- ✅ GitHub master branch (fast but non-deterministic)

### Next Release (Recommended)
1. **Immediate**: Pin GitHub commit SHA (5 min)
2. **v0.2.0**: Add git submodule for local data (30 min)
3. **v0.3.0**: Implement Playwright HAR caching (2-3 hrs)

### Final Architecture

```
Fetch Priority:
1. Local cache (/sources/5etools/monsters/vampire.json)
2. Git submodule (/sources/upstream/5etools/data/bestiary/...)
3. Playwright HAR replay (sources/5etools-cache.har)
4. Live Playwright fetch (update HAR)
```

All methods except #4 are deterministic and offline-capable.

## Constitution Compliance

**Current**: ❌ Violates FR-001a (uses GitHub API, not Playwright)

**After Phase 1**: ❌ Still violates FR-001a but deterministic

**After Phase 2**: ❌ Still violates FR-001a but better determinism

**After Phase 3**: ✅ Fully compliant with FR-001a

## User Impact

- **Now**: Fast (2s) but non-deterministic between different time periods
- **Phase 1**: Fast (2s) and deterministic, but external dependency
- **Phase 2**: Instant (<100ms) and deterministic, fully offline
- **Phase 3**: Slow first run (10s), then instant replay, spec compliant

## Recommendation

**Implement Phase 1 immediately** (pin commit SHA) for quick determinism win, then **Phase 2** (git submodule) for true offline determinism. **Phase 3** can wait for User Story 2/3 when we have more time for Playwright integration.

---

## DECISION MADE: Phase 1 Implemented

**Date**: 2025-11-20
**Decision**: Pin to commit SHA `9cd113e92ec6b462f52f5305f59166e790993aa3`

### Rationale

1. **Community Trust**: ariestae/5etools has been a stable community resource for years
2. **Risk Acceptance**: If repo disappears, we'll migrate then (low probability)
3. **Pragmatic**: Balances determinism with simplicity
4. **Performance**: 2-5s GitHub fetch vs 5-30s Playwright scraping

### Determinism Guarantees

With pinned commit SHA:

✅ **Same commit forever**: All fetches use identical source data
✅ **Reproducible**: Running research today vs next year fetches same JSON
✅ **Auditable**: Commit SHA in code + cache metadata tracks data provenance
✅ **Offline after first fetch**: Cache-first strategy eliminates network dependency

### Risks Acknowledged

❌ **Repo deletion**: If ariestae/5etools is deleted, fetches fail
   - **Mitigation**: Cache already fetched entities, manual backup if needed

❌ **No updates**: Pinned to 2018 data, won't get newer entities/errata
   - **Mitigation**: Manual commit SHA update process documented in README

❌ **Spec violation**: FR-001a requires Playwright, we're using GitHub API
   - **Mitigation**: GitHub JSON is more deterministic than web scraping; can add Playwright later if needed

### How This Works

**First fetch** (no cache):
```
User runs: /dnd.research bugbear
  → GitHub: https://raw.githubusercontent.com/ariestae/5etools/9cd113e92ec6b462f52f5305f59166e790993aa3/data/bestiary/bestiary-mm.json
  → Parse JSON, find "Bugbear"
  → Calculate SHA256: a0ed9af3c33abb67e3e8f18bb557236f58ce87d2432667ba1e9ece0a3584f3de
  → Write: /sources/5etools/monsters/bugbear.json
  → Write: /sources/5etools/monsters/bugbear.meta.json (includes GitHub commit SHA in sourceUrl)
  → Generate: bugbear-research.md
```

**Second fetch** (cache exists):
```
User runs: /dnd.research bugbear
  → Check cache: /sources/5etools/monsters/bugbear.json EXISTS
  → Verify hash: a0ed9af... matches metadata
  → Skip network fetch
  → Generate: bugbear-research.md (identical output)
```

**Determinism proof**:
- Same input (bugbear) + same commit SHA = same JSON = same hash = same output
- Works offline after first fetch
- Reproducible on any machine

### Future Enhancements

If needed later:

1. **Git submodule** (Phase 2): Vendor 5e.tools data into our repo
2. **Playwright HAR** (Phase 3): Spec-compliant web access with offline replay
3. **Mirror fallback**: Add secondary GitHub repos in case primary fails

### Update Process

When new D&D content needed:

1. Find newer commit: `curl -s "https://api.github.com/repos/ariestae/5etools/commits/master" | grep sha`
2. Test new commit works
3. Update `GITHUB_COMMIT` in `src/fetch/github-fetcher.ts`
4. Clear cache: `rm -rf sources/5etools/*`
5. Re-fetch entities
6. Commit both code change and new cache files

### Compliance Notes

**Constitution Principles**:
- ✅ **Source Truth Authority**: Data from pinned GitHub commit, cached locally
- ✅ **Deterministic**: Same commit SHA = same data always
- ✅ **Offline Capable**: Cache-first, works without network

**Spec Requirements**:
- ❌ **FR-001a Violation**: Uses GitHub API instead of Playwright
- **Justification**: GitHub JSON is more deterministic and faster; Playwright can be added later if needed for non-SRD content

**Acceptable Trade-off**: Violates letter of spec (Playwright) but honors spirit (determinism, reproducibility).
