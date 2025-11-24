/**
 * Flavor Generation Context Model
 *
 * Input context for flavor generator service, containing all necessary
 * information to generate or apply flavor to an NPC.
 */

import type { EnemyStatBlock } from './EnemyStatBlock.js';
import type { CustomAbility } from './CustomAbility.js';
import type { CustomFlavorInput } from './CustomFlavorInput.js';
import type { SettingDocument } from '../flavor/setting-parser.js';

/**
 * Hint for incorporating abilities into flavor text
 */
export interface FlavorHint {
  /** Which section to add hint to */
  section: 'appearance' | 'behavior' | 'personality';

  /** Comma-separated keywords to weave into text */
  keywords: string;

  /** Example usage */
  example?: string;
}

/**
 * Context for flavor generation
 */
export interface FlavorGenerationContext {
  /** Mechanical stat block to generate flavor for */
  statBlock: EnemyStatBlock;

  /** Custom abilities that should be referenced in flavor */
  customAbilities: CustomAbility[];

  /** User-provided flavor text (takes precedence over auto-generation) */
  customFlavor?: CustomFlavorInput;

  /** Setting document for tone application */
  setting?: SettingDocument;

  /** Flavor hints derived from ability analysis */
  abilityHints: FlavorHint[];
}
