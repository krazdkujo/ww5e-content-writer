/**
 * GitHub Data Fetcher
 * Per research.md: Primary strategy - fetch JSON directly from GitHub mirrors
 * Faster and more deterministic than web scraping
 */

/**
 * GitHub repository information for 5e.tools data
 * Per research.md: ariestae/5etools mirror provides structured JSON
 *
 * DETERMINISM: Pinned to specific commit SHA for reproducibility
 * This commit (2018-05-21) contains stable D&D 5E SRD data from 5e.tools
 * If update needed, change GITHUB_COMMIT to a newer verified SHA
 */
const GITHUB_REPO = 'ariestae/5etools';
const GITHUB_COMMIT = '9cd113e92ec6b462f52f5305f59166e790993aa3'; // Pinned: 2018-05-21
const BASE_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_COMMIT}/data`;

/**
 * Category to data file mapping
 * Maps entity categories to their respective JSON files in the GitHub repository
 */
const CATEGORY_FILES: Record<string, string> = {
  monsters: 'bestiary/bestiary-mm.json',
  spells: 'spells/spells-phb.json',
  items: 'items/items-base.json',
  classes: 'class/class-index.json',
  races: 'races/races.json',
  backgrounds: 'backgrounds.json',
  feats: 'feats.json',
};

/**
 * Fetch entity data from GitHub JSON repository
 * Per contracts/research-agent.md: Priority 1 fetch method (fastest, most deterministic)
 *
 * @param category - Entity category (monsters, spells, etc.)
 * @param entityName - Name of entity to find
 * @returns Entity data object or null if not found
 */
export async function fetchFromGitHub(
  category: string,
  entityName: string
): Promise<{ data: any; sourceUrl: string } | null> {
  const dataFile = CATEGORY_FILES[category];
  if (!dataFile) {
    console.log(`[GitHub Fetcher] Unknown category: ${category}`);
    return null;
  }

  const url = `${BASE_URL}/${dataFile}`;

  try {
    console.log(`[GitHub Fetcher] Fetching from: ${url}`);
    const response = await fetch(url);

    if (!response.ok) {
      console.log(`[GitHub Fetcher] HTTP ${response.status} for ${url}`);
      return null;
    }

    const json = await response.json();

    // Different data files have different structures
    // Bestiary files have { "monster": [...] }
    // Spell files have { "spell": [...] }
    // Item files have { "baseitem": [...], "item": [...] }

    let entities: any[] = [];
    if (json.monster) entities = json.monster;
    else if (json.spell) entities = json.spell;
    else if (json.item) entities = json.item;
    else if (json.baseitem) entities = json.baseitem;
    else if (json.class) entities = json.class;
    else if (json.race) entities = json.race;
    else if (json.background) entities = json.background;
    else if (json.feat) entities = json.feat;
    else entities = Array.isArray(json) ? json : [];

    // Find entity by name (case-insensitive)
    const normalizedName = entityName.toLowerCase().replace(/-/g, ' ');
    const found = entities.find(
      (e: any) => e.name && e.name.toLowerCase() === normalizedName
    );

    if (found) {
      console.log(`[GitHub Fetcher] Found entity: ${found.name}`);
      return { data: found, sourceUrl: url };
    }

    console.log(`[GitHub Fetcher] Entity "${entityName}" not found in ${category}`);
    return null;
  } catch (error) {
    console.log(`[GitHub Fetcher] Error fetching from ${url}:`, error);
    return null;
  }
}

/**
 * Check if GitHub is reachable (for network availability detection)
 *
 * @returns True if GitHub is reachable, false otherwise
 */
export async function isGitHubReachable(): Promise<boolean> {
  try {
    const response = await fetch('https://github.com', { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}
