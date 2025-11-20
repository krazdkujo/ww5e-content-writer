/**
 * Tone Application Engine
 *
 * Applies setting-appropriate tone to D&D content descriptions.
 * Uses voice guidelines from setting documents to generate consistent flavor text.
 */

import type { SettingDocument, VoiceGuideline } from './setting-parser.js';
import type { MonsterMechanics } from './mechanics-extractor.js';

/**
 * Flavored content sections
 */
export interface FlavoredSections {
  appearance?: string;
  behavior?: string;
  lairDescription?: string;
  flavoredActions?: Map<string, string>; // action name -> flavored description
}

/**
 * Apply tone to monster content
 */
export function applyToneToMonster(
  mechanics: MonsterMechanics,
  setting: SettingDocument,
  sourceData: any
): FlavoredSections {
  const flavored: FlavoredSections = {};

  // Generate appearance description
  flavored.appearance = generateAppearanceDescription(mechanics, setting, sourceData);

  // Generate behavior description
  flavored.behavior = generateBehaviorDescription(mechanics, setting, sourceData);

  // Generate lair description (if monster typically has lair)
  if (shouldHaveLair(mechanics, sourceData)) {
    flavored.lairDescription = generateLairDescription(mechanics, setting, sourceData);
  }

  // Add flavor to actions (enhance descriptions, keep mechanics)
  flavored.flavoredActions = flavorActions(mechanics, setting, sourceData);

  return flavored;
}

/**
 * Generate appearance description based on tone
 */
function generateAppearanceDescription(
  mechanics: MonsterMechanics,
  setting: SettingDocument,
  sourceData: any
): string {
  const tone = setting.toneDescriptors[0] || 'neutral';
  const entityName = mechanics.name;
  const size = sourceData.size || 'medium';
  const type = sourceData.type || 'creature';

  // Base appearance from source data
  const baseDescription = sourceData.entries?.[0] || `A ${size} ${type}.`;

  // Apply tone-specific enhancements
  if (tone.includes('dark') || tone.includes('gothic') || tone.includes('ominous')) {
    return applyGothicTone(baseDescription, mechanics, sourceData);
  } else if (tone.includes('comedic') || tone.includes('humorous') || tone.includes('whimsical')) {
    return applyComedicTone(baseDescription, mechanics, sourceData);
  } else if (tone.includes('heroic') || tone.includes('epic')) {
    return applyHeroicTone(baseDescription, mechanics, sourceData);
  } else {
    // Neutral tone - clean up but don't add dramatic elements
    return baseDescription;
  }
}

/**
 * Apply gothic/dark tone
 */
function applyGothicTone(baseDescription: string, mechanics: MonsterMechanics, sourceData: any): string {
  let description = baseDescription;

  // Enhance with dark imagery
  if (mechanics.name.toLowerCase().includes('vampire')) {
    description = description.replace(
      /pale skin/gi,
      'corpse-pale flesh'
    ).replace(
      /red eyes/gi,
      'eyes that burn with unholy crimson hunger'
    );

    // Add atmosphere
    description += ' An aura of dread clings to it like a burial shroud, and the stench of the grave follows in its wake.';
  }

  // Add ominous movement description
  const walkSpeed = mechanics.speed.walk;
  if (walkSpeed && typeof walkSpeed === 'number' && walkSpeed >= 30) {
    description += ' Its movements possess a predatory grace that defies the laws of nature.';
  }

  return description;
}

/**
 * Apply comedic tone
 */
function applyComedicTone(baseDescription: string, mechanics: MonsterMechanics, sourceData: any): string {
  let description = baseDescription;

  // Add humorous observations
  if (mechanics.name.toLowerCase().includes('vampire')) {
    description = description.replace(
      /pale skin/gi,
      'complexion that suggests a severe vitamin D deficiency'
    ).replace(
      /red eyes/gi,
      'eyes that glow red like a low-battery indicator'
    );

    description += ' It dramatically swooshes its cape at every opportunity, even when there\'s no wind.';
  }

  return description;
}

/**
 * Apply heroic/epic tone
 */
function applyHeroicTone(baseDescription: string, mechanics: MonsterMechanics, sourceData: any): string {
  let description = baseDescription;

  // Add majesty and gravitas
  let cr: number;
  if (typeof mechanics.challengeRating === 'number') {
    cr = mechanics.challengeRating;
  } else {
    const crStr = mechanics.challengeRating.toString();
    if (crStr.includes('/')) {
      const [num, den] = crStr.split('/').map(Number);
      cr = num / den;
    } else {
      cr = parseFloat(crStr);
    }
  }

  if (cr >= 10) {
    description = `A creature of legend, ${description.toLowerCase()}`;
    description += ' Its very presence commands respect and fear in equal measure.';
  }

  return description;
}

/**
 * Generate behavior description
 */
function generateBehaviorDescription(
  mechanics: MonsterMechanics,
  setting: SettingDocument,
  sourceData: any
): string {
  const tone = setting.toneDescriptors[0] || 'neutral';
  const hasLegendaryActions = mechanics.legendaryActions && mechanics.legendaryActions.length > 0;

  let behavior = '';

  // Tactical behavior based on legendary actions
  if (hasLegendaryActions) {
    if (tone.includes('dark') || tone.includes('gothic')) {
      behavior = `${mechanics.name} is a master manipulator and tactician, using its legendary actions to control the battlefield. `;
    } else if (tone.includes('comedic')) {
      behavior = `${mechanics.name} fancies itself a tactical genius, though its legendary actions often result in theatrical displays. `;
    } else {
      behavior = `${mechanics.name} uses its legendary actions strategically to gain advantage in combat. `;
    }
  }

  // Combat style based on actions
  if (mechanics.actions && mechanics.actions.length > 0) {
    const hasBite = mechanics.actions.some(a => a.name.toLowerCase().includes('bite'));
    const hasGrapple = mechanics.actions.some(a => a.description.toLowerCase().includes('grapple'));

    if (hasBite && hasGrapple) {
      if (tone.includes('dark') || tone.includes('gothic')) {
        behavior += 'It prefers to grapple victims before delivering its life-draining bite, savoring the terror in their eyes as it feeds. ';
      } else {
        behavior += 'It typically grapples its target before biting. ';
      }
    }
  }

  // Retreat behavior for intelligent creatures
  if (mechanics.abilityScores.int >= 10) {
    if (tone.includes('dark') || tone.includes('gothic')) {
      behavior += 'When threatened, it transforms into mist or flees to its coffin to regenerate.';
    } else {
      behavior += 'When outmatched, it will retreat to recover.';
    }
  }

  return behavior.trim();
}

/**
 * Generate lair description
 */
function generateLairDescription(
  mechanics: MonsterMechanics,
  setting: SettingDocument,
  sourceData: any
): string {
  const tone = setting.toneDescriptors[0] || 'neutral';
  const entityName = mechanics.name;

  // Lair descriptions vary by entity type and tone
  if (entityName.toLowerCase().includes('vampire')) {
    if (tone.includes('dark') || tone.includes('gothic')) {
      return 'The vampire\'s lair is a place of shadow and decay, where light fears to tread. Ancient crypts and forgotten chambers echo with the whispers of the damned, and the air hangs heavy with the promise of death. Coffins lie arranged in macabre ceremony, each a potential sanctuary for the undead lord.';
    } else if (tone.includes('comedic')) {
      return 'The vampire\'s lair looks like a Halloween store exploded in a basement. Fake cobwebs mix with real ones, and there\'s an surprising amount of velvet. The coffins are arranged with obvious feng shui considerations, and there\'s a mini-fridge (you don\'t want to know what\'s in it).';
    } else {
      return 'The vampire\'s lair is typically located in a dark, secluded area such as a crypt or ancient castle. It contains coffins and is protected from sunlight.';
    }
  }

  // Generic lair description
  return `${entityName}\'s lair reflects its nature and provides strategic advantages in combat.`;
}

/**
 * Check if monster should have lair description
 */
function shouldHaveLair(mechanics: MonsterMechanics, sourceData: any): boolean {
  // Monsters with CR >= 5 typically have lairs
  let cr: number;
  if (typeof mechanics.challengeRating === 'number') {
    cr = mechanics.challengeRating;
  } else {
    // Handle fractions like "1/2"
    const crStr = mechanics.challengeRating.toString();
    if (crStr.includes('/')) {
      const [num, den] = crStr.split('/').map(Number);
      cr = num / den;
    } else {
      cr = parseFloat(crStr);
    }
  }

  if (cr >= 5) return true;

  // Specific monster types always have lairs
  const lairTypes = ['vampire', 'dragon', 'lich', 'beholder', 'aboleth'];
  const name = mechanics.name.toLowerCase();

  return lairTypes.some(type => name.includes(type));
}

/**
 * Add flavor to action descriptions while preserving mechanics
 */
function flavorActions(
  mechanics: MonsterMechanics,
  setting: SettingDocument,
  sourceData: any
): Map<string, string> {
  const flavored = new Map<string, string>();
  const tone = setting.toneDescriptors[0] || 'neutral';

  if (!mechanics.actions) return flavored;

  for (const action of mechanics.actions) {
    let flavorText = '';

    // Add flavor based on action type and tone
    if (action.name.toLowerCase().includes('bite')) {
      if (tone.includes('dark') || tone.includes('gothic')) {
        flavorText = 'The vampire lunges with unholy hunger, sinking its fangs deep into the victim\'s throat.';
      } else if (tone.includes('comedic')) {
        flavorText = 'The vampire goes for the dramatic neck-bite, probably practicing this move in front of a mirror.';
      }
    } else if (action.name.toLowerCase().includes('claw') || action.name.toLowerCase().includes('unarmed')) {
      if (tone.includes('dark') || tone.includes('gothic')) {
        flavorText = 'Its claws rake with preternatural strength, tearing through flesh and armor alike.';
      }
    }

    if (flavorText) {
      flavored.set(action.name, flavorText);
    }
  }

  return flavored;
}
