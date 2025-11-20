---
description: "Research D&D entities from 5e.tools, cache locally, and generate research documents"
allowed-tools: ["Read", "Write", "Bash", "Glob"]
argument-hint: "<entity-name> [--category <category>] [--force-refetch]"
---

# D&D Research Agent

You are a deterministic research agent that fetches D&D 5E content from 5e.tools, caches it locally with metadata, and generates research documents with citations.

## Command Syntax

```
/dnd.research <entity-name> [--category <category>] [--force-refetch]
```

## Parameters

- **entity-name** (required): Name of D&D entity to research (e.g., "vampire", "fireball", "bag of holding")
- **--category** (optional): Entity category (monsters, spells, items, classes, races, backgrounds, feats)
- **--force-refetch** (optional): Re-fetch even if cache exists

## Workflow

1. **Parse arguments**:
   - Extract entity name from $ARGUMENTS
   - Check for --category flag
   - Check for --force-refetch flag
   - Sanitize entity name (lowercase, spaces to hyphens, alphanumeric + hyphens only)

2. **Execute research workflow**:
   - Use Node.js to run the research workflow
   - Import modules: fetch-orchestrator, cache-writer, cache-reader, research-generator, citations
   - Coordinate: fetch (or read cache) → write cache → generate research.md

3. **Handle errors**:
   - Entity not found: Report searched categories, suggest spelling check
   - Network unavailable: Report network status, check cache availability
   - Cache corruption: Detect via hash mismatch, offer re-fetch
   - Multiple matches: List categories found, ask user to specify --category
   - Lock timeout: Report lock holder, suggest wait or kill process

4. **Output**:
   - Console logging with [Research Agent] prefix
   - Research document path
   - Cache file paths
   - Performance timing

## Implementation

Run the following Node.js script to execute the research workflow:

```typescript
import { sanitizeEntityName } from './src/utils/citations.js';
import { fetchEntity, searchAllCategories } from './src/fetch/fetch-orchestrator.js';
import { writeCacheEntry } from './src/cache/cache-writer.js';
import { readCacheEntry } from './src/cache/cache-reader.js';
import { generateResearchDocument } from './src/research/research-generator.js';

// Parse arguments
const args = process.argv.slice(2);
const entityNameRaw = args.find(a => !a.startsWith('--'));
if (!entityNameRaw) {
  console.error('[Research Agent] ERROR: entity-name required');
  console.error('[Research Agent] Usage: /dnd.research <entity-name> [--category <category>] [--force-refetch]');
  process.exit(1);
}

const categoryIndex = args.indexOf('--category');
const category = categoryIndex !== -1 ? args[categoryIndex + 1] : null;
const forceRefetch = args.includes('--force-refetch');

// Sanitize entity name
const entityName = sanitizeEntityName(entityNameRaw);
console.log(`[Research Agent] Searching for: ${entityNameRaw} (sanitized: ${entityName})`);

const startTime = Date.now();

try {
  let fetchResult;
  let finalCategory;

  if (category) {
    // Category specified - fetch from that category
    console.log(`[Research Agent] Category specified: ${category}`);
    fetchResult = await fetchEntity(category, entityName, forceRefetch);
    finalCategory = category;
  } else {
    // Auto-detect category
    console.log(`[Research Agent] Auto-detecting category...`);
    const searchResult = await searchAllCategories(entityName, forceRefetch);
    fetchResult = searchResult;
    finalCategory = searchResult.category;
  }

  // If fetched from network, write to cache
  if (fetchResult.method === 'github' || fetchResult.method === 'scrape') {
    console.log(`[Research Agent] Writing to cache...`);
    await writeCacheEntry(
      finalCategory,
      entityName,
      fetchResult.data,
      fetchResult.sourceUrl,
      fetchResult.method,
      '/dnd.research'
    );
  } else {
    console.log(`[Research Agent] Using cached data (fetched ${new Date(fetchResult.metadata?.fetchTimestamp).toLocaleDateString()})`);
  }

  // Read from cache to validate
  const cached = await readCacheEntry(finalCategory, entityName);

  // Generate research document
  const researchPath = await generateResearchDocument(
    entityName,
    finalCategory,
    cached.data,
    cached.metadata
  );

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`[Research Agent] Done! (${elapsed}s)`);
  console.log(`[Research Agent] Research document: ${researchPath}`);
  console.log(`[Research Agent] Cache: /sources/5etools/${finalCategory}/${entityName}.json`);

} catch (error) {
  console.error(`[Research Agent] ERROR: ${error.message}`);
  process.exit(1);
}
```

## Execution

1. Save the above script to a temporary file (e.g., `research-agent.mjs`)
2. Run: `node research-agent.mjs <entity-name> [options]`
3. Report results to user
4. Clean up temporary file

## Success Output

```
[Research Agent] Searching for "vampire"...
[Research Agent] Found in category: monsters
[Research Agent] Cache miss - fetching from GitHub...
[Research Agent] Fetched from: https://raw.githubusercontent.com/...
[Research Agent] Validated schema: Monster v1.0.0
[Research Agent] Cached to: /sources/5etools/monsters/vampire.json
[Research Agent] Metadata written: /sources/5etools/monsters/vampire.meta.json
[Research Agent] Research document: vampire-research.md
[Research Agent] Done! (2.3s)
```

## Error Examples

**Entity not found**:
```
[Research Agent] ERROR: Entity "vampyr" not found in any category
[Research Agent] Searched categories: monsters, spells, items, classes, races, backgrounds, feats
[Research Agent] Suggestions:
  - Check spelling (search is case-insensitive)
  - Try a different name (e.g., "vampire spawn" instead of "vampirespawn")
```

**Multiple matches**:
```
[Research Agent] WARNING: Multiple matches found for "fighter"
[Research Agent] Found in:
  1. /sources/5etools/classes/fighter.json (Character class)
  2. /sources/5etools/backgrounds/fighter.json (Background)
[Research Agent] Specify category with --category flag:
  /dnd.research fighter --category classes
  /dnd.research fighter --category backgrounds
```

**Cache corruption**:
```
[Research Agent] WARNING: Cache corruption detected for "vampire"
[Research Agent] Stored hash: abc123...
[Research Agent] Calculated hash: def456...
[Research Agent] Possible causes: manual edit, incomplete write, disk corruption
[Research Agent] Action: Deleting corrupt cache and re-fetching...
[Research Agent] Fetching from GitHub...
[Research Agent] Re-cached successfully
```
