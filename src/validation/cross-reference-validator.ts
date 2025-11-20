/**
 * Cross-Reference Validator
 *
 * Verifies spell/monster/item names referenced in content resolve to actual entities.
 * Ensures internal consistency and prevents broken references.
 */

import { readdir, access } from 'fs/promises';
import { join } from 'path';

/**
 * Cross-reference validation result
 */
export interface CrossReferenceValidationResult {
  valid: boolean;
  references: ReferenceCheck[];
  errors: string[];
}

/**
 * Individual reference check
 */
export interface ReferenceCheck {
  name: string;
  type: 'spell' | 'monster' | 'item' | 'class' | 'race' | 'background' | 'feat';
  exists: boolean;
  cachedPath?: string;
}

/**
 * Extract entity references from content
 */
export function extractReferences(content: string): Array<{ name: string; type: string }> {
  const references: Array<{ name: string; type: string }> = [];

  // Extract spell references (usually capitalized, sometimes in italics)
  const spellMatches = content.matchAll(/(?:spell|cast|casting)\s+(?:_)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)(?:_)?/g);
  for (const match of spellMatches) {
    references.push({ name: match[1], type: 'spell' });
  }

  // Extract monster references in parenthetical citations
  const monsterMatches = content.matchAll(/\(([a-z]+(?:[- ][a-z]+)*)\s+stat\s+block\)/gi);
  for (const match of monsterMatches) {
    references.push({ name: match[1], type: 'monster' });
  }

  // Extract item references (usually after "wielding", "wearing", "using")
  const itemMatches = content.matchAll(/(?:wielding|wearing|using|carries)\s+(?:a|an|the)?\s*([a-z][a-z\s]+)/gi);
  for (const match of itemMatches) {
    references.push({ name: match[1].trim(), type: 'item' });
  }

  return references;
}

/**
 * Validate cross-references in content
 */
export async function validateCrossReferences(
  content: string,
  sourcesPath: string = join(process.cwd(), 'sources', '5etools')
): Promise<CrossReferenceValidationResult> {
  const extracted = extractReferences(content);
  const checks: ReferenceCheck[] = [];
  const errors: string[] = [];

  // Build index of available entities
  const entityIndex = await buildEntityIndex(sourcesPath);

  for (const { name, type } of extracted) {
    const normalizedName = normalizeName(name);
    const key = `${type}:${normalizedName}`;

    const exists = entityIndex.has(key);
    const cachedPath = entityIndex.get(key);

    checks.push({
      name,
      type: type as any,
      exists,
      cachedPath
    });

    if (!exists) {
      errors.push(`Reference not found: ${name} (${type}) - may need to run /dnd.research ${name} --category ${pluralizeCategory(type)}`);
    }
  }

  return {
    valid: errors.length === 0,
    references: checks,
    errors
  };
}

/**
 * Build index of all cached entities
 */
async function buildEntityIndex(sourcesPath: string): Promise<Map<string, string>> {
  const index = new Map<string, string>();
  const categories = ['monsters', 'spells', 'items', 'classes', 'races', 'backgrounds', 'feats'];

  for (const category of categories) {
    const categoryPath = join(sourcesPath, category);

    try {
      const files = await readdir(categoryPath);

      for (const file of files) {
        if (file.endsWith('.json') && !file.endsWith('.meta.json')) {
          const entityName = file.replace('.json', '');
          const singularType = singularizeCategory(category);
          const key = `${singularType}:${entityName}`;
          index.set(key, join(categoryPath, file));
        }
      }
    } catch (error) {
      // Category directory doesn't exist - skip
      continue;
    }
  }

  return index;
}

/**
 * Normalize entity name for comparison
 */
function normalizeName(name: string): string {
  return name.toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Convert singular type to plural category
 */
function pluralizeCategory(type: string): string {
  const map: Record<string, string> = {
    'monster': 'monsters',
    'spell': 'spells',
    'item': 'items',
    'class': 'classes',
    'race': 'races',
    'background': 'backgrounds',
    'feat': 'feats'
  };
  return map[type] || type + 's';
}

/**
 * Convert plural category to singular type
 */
function singularizeCategory(category: string): string {
  const map: Record<string, string> = {
    'monsters': 'monster',
    'spells': 'spell',
    'items': 'item',
    'classes': 'class',
    'races': 'race',
    'backgrounds': 'background',
    'feats': 'feat'
  };
  return map[category] || category.replace(/s$/, '');
}

/**
 * Check if specific entity exists in cache
 */
export async function checkEntityExists(
  entityName: string,
  category: string,
  sourcesPath: string = join(process.cwd(), 'sources', '5etools')
): Promise<boolean> {
  const normalizedName = normalizeName(entityName);
  const entityPath = join(sourcesPath, category, `${normalizedName}.json`);

  try {
    await access(entityPath);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Get list of missing references
 */
export async function getMissingReferences(
  content: string,
  sourcesPath?: string
): Promise<Array<{ name: string; type: string }>> {
  const result = await validateCrossReferences(content, sourcesPath);
  return result.references
    .filter(ref => !ref.exists)
    .map(ref => ({ name: ref.name, type: ref.type }));
}

/**
 * Suggest research commands for missing references
 */
export function suggestResearchCommands(missingRefs: Array<{ name: string; type: string }>): string[] {
  return missingRefs.map(ref =>
    `/dnd.research ${ref.name} --category ${pluralizeCategory(ref.type)}`
  );
}
