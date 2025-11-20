/**
 * Fetch Orchestrator
 * Per research.md: Priority: cache → GitHub → scrape
 * Coordinates fetch strategy based on availability and success
 */

import { promises as fs } from 'fs';
import { resolve } from 'path';
import { fetchFromGitHub, isGitHubReachable } from './github-fetcher.js';
import { scrapeFrom5eTools, is5eToolsReachable } from './playwright-scraper.js';

export interface FetchResult {
  data: any;
  sourceUrl: string;
  method: 'cache' | 'github' | 'scrape';
}

/**
 * Check if entity exists in cache
 * Per contracts/research-agent.md: Cache-first strategy
 *
 * @param category - Entity category
 * @param entityName - Entity name (sanitized)
 * @param projectRoot - Project root directory
 * @returns Cache file path if exists, null otherwise
 */
async function checkCache(
  category: string,
  entityName: string,
  projectRoot: string = process.cwd()
): Promise<string | null> {
  const cachePath = resolve(projectRoot, 'sources', '5etools', category, `${entityName}.json`);
  try {
    await fs.access(cachePath);
    console.log(`[Fetch Orchestrator] Cache hit: ${cachePath}`);
    return cachePath;
  } catch {
    console.log(`[Fetch Orchestrator] Cache miss for ${category}/${entityName}`);
    return null;
  }
}

/**
 * Fetch entity data using priority strategy: cache → GitHub → scrape
 * Per contracts/research-agent.md: Deterministic fetch with fallbacks
 *
 * @param category - Entity category
 * @param entityName - Entity name (sanitized)
 * @param forceRefetch - If true, bypass cache and fetch fresh data
 * @param projectRoot - Project root directory
 * @returns Fetch result with data, source URL, and method used
 * @throws Error if entity not found in any source
 */
export async function fetchEntity(
  category: string,
  entityName: string,
  forceRefetch: boolean = false,
  projectRoot: string = process.cwd()
): Promise<FetchResult> {
  // Priority 1: Check cache (unless force refetch)
  if (!forceRefetch) {
    const cachePath = await checkCache(category, entityName, projectRoot);
    if (cachePath) {
      try {
        const data = JSON.parse(await fs.readFile(cachePath, 'utf-8'));
        const metadataPath = cachePath.replace('.json', '.meta.json');
        let sourceUrl = '';
        try {
          const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));
          sourceUrl = metadata.sourceUrl;
        } catch {
          sourceUrl = 'cache (metadata unavailable)';
        }
        return { data, sourceUrl, method: 'cache' };
      } catch (error) {
        console.log(`[Fetch Orchestrator] Cache read error (treating as cache miss): ${error}`);
        // Treat as cache miss and continue to network fetch
      }
    }
  }

  // Priority 2: Fetch from GitHub
  console.log(`[Fetch Orchestrator] Attempting GitHub fetch for ${category}/${entityName}`);
  const githubReachable = await isGitHubReachable();
  if (githubReachable) {
    const githubResult = await fetchFromGitHub(category, entityName);
    if (githubResult) {
      console.log(`[Fetch Orchestrator] GitHub fetch successful`);
      return { ...githubResult, method: 'github' };
    }
  } else {
    console.log(`[Fetch Orchestrator] GitHub unreachable, skipping`);
  }

  // Priority 3: Scrape from 5e.tools (fallback)
  console.log(`[Fetch Orchestrator] Attempting 5e.tools scrape for ${category}/${entityName}`);
  const toolsReachable = await is5eToolsReachable();
  if (toolsReachable) {
    const scrapeResult = await scrapeFrom5eTools(category, entityName);
    if (scrapeResult) {
      console.log(`[Fetch Orchestrator] Scrape successful`);
      return { ...scrapeResult, method: 'scrape' };
    }
  } else {
    console.log(`[Fetch Orchestrator] 5e.tools unreachable, skipping`);
  }

  // All methods failed
  throw new Error(
    `Entity "${entityName}" not found in category "${category}". ` +
    `Tried: ${forceRefetch ? '' : 'cache, '}GitHub${githubReachable ? '' : ' (unreachable)'}, ` +
    `5e.tools scrape${toolsReachable ? '' : ' (unreachable)'}`
  );
}

/**
 * Search for entity across all categories
 * Per contracts/research-agent.md: Auto-detection when category not specified
 *
 * @param entityName - Entity name to search for
 * @param forceRefetch - If true, bypass cache
 * @param projectRoot - Project root directory
 * @returns Fetch result with category information
 * @throws Error if entity not found in any category or multiple matches found
 */
export async function searchAllCategories(
  entityName: string,
  forceRefetch: boolean = false,
  projectRoot: string = process.cwd()
): Promise<FetchResult & { category: string }> {
  const categories = ['monsters', 'spells', 'items', 'classes', 'races', 'backgrounds', 'feats'];
  const matches: Array<{ category: string; result: FetchResult }> = [];

  for (const category of categories) {
    try {
      const result = await fetchEntity(category, entityName, forceRefetch, projectRoot);
      matches.push({ category, result });
    } catch {
      // Entity not in this category, continue searching
      continue;
    }
  }

  if (matches.length === 0) {
    throw new Error(
      `Entity "${entityName}" not found in any category. ` +
      `Searched: ${categories.join(', ')}`
    );
  }

  if (matches.length > 1) {
    const categoryList = matches.map(m => m.category).join(', ');
    throw new Error(
      `Multiple matches found for "${entityName}" in categories: ${categoryList}. ` +
      `Please specify category with --category flag.`
    );
  }

  const { category, result } = matches[0];
  console.log(`[Fetch Orchestrator] Found in category: ${category}`);
  return { ...result, category };
}
