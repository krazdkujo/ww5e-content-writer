// T016-T018: Flavor Generator Service - Auto-generates narrative flavor from stat blocks

import type { EnemyStatBlock } from '../models/EnemyStatBlock.js';
import type { FlavorElements } from '../models/FlavorElements.js';
import type { FlavorGenerationContext, FlavorHint } from '../models/FlavorGenerationContext.js';
import type { CustomAbility } from '../models/CustomAbility.js';
import type { SettingDocument } from '../flavor/setting-parser.js';

/**
 * T016: FlavorGenerator service - Main entry point for flavor generation
 */
export class FlavorGenerator {
  /**
   * Generate flavor elements from context
   *
   * This method orchestrates the entire flavor generation process:
   * 1. Analyze abilities to extract flavor hints
   * 2. Apply custom flavor precedence (user-provided > auto-generated)
   * 3. Generate missing sections using stat block + hints
   * 4. Apply setting tone if provided
   * 5. Track generation metadata
   */
  async generate(context: FlavorGenerationContext): Promise<FlavorElements> {
    const { statBlock, customAbilities, customFlavor, setting } = context;

    // T017: Analyze abilities to extract flavor hints
    const abilityHints = customAbilities.length > 0
      ? customAbilities.map(ability => analyzeAbilityForFlavor(ability))
      : [];

    // T018: Generate flavor elements with precedence: user-provided > auto-generated
    const appearance = customFlavor?.appearance
      ? customFlavor.appearance
      : generateAppearance(statBlock, abilityHints, setting);

    const behavior = customFlavor?.behavior
      ? customFlavor.behavior
      : generateBehavior(statBlock, abilityHints, setting);

    const personality = customFlavor?.personality
      ? customFlavor.personality
      : generatePersonality(statBlock, abilityHints, setting);

    // Lair description only for high-CR creatures (CR 5+)
    const lairDescription = statBlock.challengeRating >= 5
      ? generateLairDescription(statBlock, setting)
      : undefined;

    // Track which sections were user-provided vs auto-generated
    const appearanceSource = customFlavor?.appearance ? 'user-provided' : 'auto-generated';
    const behaviorSource = customFlavor?.behavior ? 'user-provided' : 'auto-generated';
    const personalitySource = customFlavor?.personality ? 'user-provided' : 'auto-generated';

    return {
      appearance,
      behavior,
      personality,
      lairDescription,
      generationMetadata: {
        appearanceSource,
        behaviorSource,
        personalitySource,
      },
    };
  }
}

/**
 * T017: Analyze custom ability to extract flavor hints
 *
 * Maps mechanical abilities to narrative elements:
 * - Fire abilities → smoke, embers, heat distortion
 * - Psychic abilities → piercing gaze, glowing eyes
 * - Grappling abilities → close combat preference
 */
export function analyzeAbilityForFlavor(ability: CustomAbility): FlavorHint {
  const name = ability.name.toLowerCase();
  const description = ability.description.toLowerCase();

  // Fire-related abilities
  if (name.includes('fire') || name.includes('flame') || name.includes('burn')) {
    if ('damage' in ability && ability.damage?.type === 'fire') {
      return {
        section: 'appearance',
        keywords: 'smoke, embers, heat distortion, glowing',
        example: 'smoke curls from its nostrils, and embers dance in its eyes',
      };
    }
  }

  // Cold/ice abilities
  if (name.includes('cold') || name.includes('ice') || name.includes('frost')) {
    return {
      section: 'appearance',
      keywords: 'frost, icicles, frozen mist, crystalline',
      example: 'frost forms on nearby surfaces as it moves',
    };
  }

  // Psychic/telepathic abilities
  if (name.includes('telepathy') || name.includes('mind') || name.includes('psychic')) {
    return {
      section: 'appearance',
      keywords: 'piercing gaze, glowing eyes, ethereal presence',
      example: 'its eyes seem to pierce through thoughts',
    };
  }

  // Lightning/thunder abilities
  if (name.includes('lightning') || name.includes('thunder') || name.includes('shock')) {
    return {
      section: 'appearance',
      keywords: 'crackling energy, ozone smell, static discharge',
      example: 'crackling energy arcs between its fingertips',
    };
  }

  // Poison/acid abilities
  if (name.includes('poison') || name.includes('acid') || name.includes('venom')) {
    return {
      section: 'appearance',
      keywords: 'noxious fumes, corrosive drips, toxic coloration',
      example: 'noxious fumes seep from its pores',
    };
  }

  // Necrotic/death abilities
  if (name.includes('necrotic') || name.includes('death') || name.includes('drain') || name.includes('wither')) {
    return {
      section: 'appearance',
      keywords: 'decayed flesh, unholy aura, withered appearance',
      example: 'an aura of death clings to it like a shroud',
    };
  }

  // Radiant/holy abilities
  if (name.includes('radiant') || name.includes('holy') || name.includes('light')) {
    return {
      section: 'appearance',
      keywords: 'glowing aura, radiant light, divine presence',
      example: 'a soft radiance emanates from its form',
    };
  }

  // Grappling/restraining abilities
  if (name.includes('grapple') || name.includes('grab') || name.includes('crush') || name.includes('constrict')) {
    return {
      section: 'behavior',
      keywords: 'close combat, restrains foes, crushing grip',
      example: 'prefers to close distance and restrain its victims',
    };
  }

  // Breath weapon abilities
  if (name.includes('breath')) {
    return {
      section: 'behavior',
      keywords: 'exhales devastating energy, keeps distance, area control',
      example: 'opens combat with its devastating breath weapon',
    };
  }

  // Regeneration abilities
  if (name.includes('regenerat') || name.includes('heal')) {
    return {
      section: 'appearance',
      keywords: 'wounds close quickly, unnaturally fast healing',
      example: 'wounds close unnaturally fast before your eyes',
    };
  }

  // Flight/hover abilities
  if (ability.type === 'trait' && (name.includes('fly') || name.includes('hover') || name.includes('levitat'))) {
    return {
      section: 'behavior',
      keywords: 'airborne combat, swoops and dives, height advantage',
      example: 'prefers to attack from above, using its mobility advantage',
    };
  }

  // Default: generic ability reference
  return {
    section: 'behavior',
    keywords: `uses ${ability.name}`,
    example: `employs its ${ability.name} ability strategically`,
  };
}

/**
 * Generate appearance description from stat block and hints
 */
function generateAppearance(
  statBlock: EnemyStatBlock,
  hints: FlavorHint[],
  setting?: SettingDocument
): string {
  const appearanceHints = hints.filter(h => h.section === 'appearance');
  const { size, type, name } = statBlock;

  // Build base appearance
  let appearance = `A ${size.toLowerCase()} ${type}`;

  // Add physical description based on type
  if (type === 'humanoid') {
    appearance += ` with a menacing presence`;
  } else if (type === 'dragon') {
    appearance += ` with scales that shimmer in the light`;
  } else if (type === 'undead') {
    appearance += ` with decayed, lifeless features`;
  } else if (type === 'fiend') {
    appearance += ` with otherworldly, malevolent features`;
  } else if (type === 'celestial') {
    appearance += ` with an aura of divine grace`;
  } else if (type === 'aberration') {
    appearance += ` with an unnatural, alien form`;
  } else if (type === 'construct') {
    appearance += ` constructed of metal and magic`;
  } else if (type === 'elemental') {
    appearance += ` formed of pure elemental energy`;
  }

  // Add ability-based visual elements
  if (appearanceHints.length > 0) {
    const visualElements = appearanceHints
      .map(h => h.example || h.keywords.split(',')[0].trim())
      .slice(0, 2) // Limit to 2 visual elements to avoid clutter
      .join(', and ');

    appearance += `. ${capitalizeFirst(visualElements)}.`;
  } else {
    appearance += `.`;
  }

  // Apply setting tone if available
  if (setting) {
    appearance = applySettingTone(appearance, setting);
  }

  return appearance;
}

/**
 * Generate behavior description from stat block and hints
 */
function generateBehavior(
  statBlock: EnemyStatBlock,
  hints: FlavorHint[],
  setting?: SettingDocument
): string {
  const behaviorHints = hints.filter(h => h.section === 'behavior');
  const hasMultiattack = statBlock.actions.some(a => a.name === 'Multiattack');
  const hasLegendaryActions = statBlock.legendaryActions !== undefined;

  let behavior = '';

  // Combat tactics
  if (hasMultiattack) {
    behavior = 'In combat, it strikes with multiple attacks in rapid succession';
  } else {
    behavior = 'In combat, it focuses its attacks carefully';
  }

  // Add ability-based tactical elements
  if (behaviorHints.length > 0) {
    const tactics = behaviorHints[0].example || behaviorHints[0].keywords;
    behavior += `, ${tactics}`;
  }

  behavior += '.';

  // Add legendary action behavior
  if (hasLegendaryActions) {
    behavior += ' It uses its legendary actions to maintain control of the battlefield, never allowing foes respite.';
  }

  // Add intelligence-based tactics
  const intelligence = statBlock.abilityScores.intelligence;
  if (intelligence >= 10) {
    behavior += ' It fights with cunning and strategy, exploiting weaknesses and retreating when necessary.';
  } else if (intelligence <= 5) {
    behavior += ' It relies on instinct and aggression rather than tactics.';
  }

  // Apply setting tone if available
  if (setting) {
    behavior = applySettingTone(behavior, setting);
  }

  return behavior;
}

/**
 * Generate personality description from stat block and hints
 */
function generatePersonality(
  statBlock: EnemyStatBlock,
  hints: FlavorHint[],
  setting?: SettingDocument
): string {
  const personalityHints = hints.filter(h => h.section === 'personality');
  const { type, alignment, abilityScores } = statBlock;

  let personality = '';

  // Base personality on alignment
  if (alignment.includes('evil')) {
    if (alignment.includes('lawful')) {
      personality = 'Cold and calculating, it pursues its goals with methodical ruthlessness.';
    } else if (alignment.includes('chaotic')) {
      personality = 'Cruel and unpredictable, it delights in causing suffering and chaos.';
    } else {
      personality = 'Self-serving and merciless, it cares only for its own desires.';
    }
  } else if (alignment.includes('good')) {
    if (alignment.includes('lawful')) {
      personality = 'Noble and dutiful, it follows a strict code of honor.';
    } else if (alignment.includes('chaotic')) {
      personality = 'Free-spirited and benevolent, it fights for freedom and justice.';
    } else {
      personality = 'Kind and compassionate, it seeks to protect the innocent.';
    }
  } else if (alignment === 'unaligned') {
    personality = 'It acts on instinct rather than moral reasoning, driven by primal needs.';
  } else {
    personality = 'Pragmatic and balanced, it makes decisions based on circumstance.';
  }

  // Add intelligence-based traits
  if (abilityScores.intelligence >= 14) {
    personality += ' Its keen intellect makes it a formidable opponent both in combat and conversation.';
  } else if (abilityScores.intelligence >= 10) {
    personality += ' It possesses enough cunning to plan and adapt to circumstances.';
  }

  // Add charisma-based traits
  if (abilityScores.charisma >= 14) {
    personality += ' Its commanding presence makes it a natural leader and manipulator.';
  } else if (abilityScores.charisma <= 6) {
    personality += ' It has little regard for social interaction, preferring actions to words.';
  }

  // Apply setting tone if available
  if (setting) {
    personality = applySettingTone(personality, setting);
  }

  return personality;
}

/**
 * Generate lair description for high-CR creatures
 */
function generateLairDescription(
  statBlock: EnemyStatBlock,
  setting?: SettingDocument
): string {
  const { type, name, challengeRating } = statBlock;

  let lair = '';

  // Type-specific lair descriptions
  if (type === 'dragon') {
    lair = 'The dragon\'s lair is a vast cavern filled with its hoard of treasure. The walls shimmer with reflected gold, and the air is thick with the scent of ancient magic.';
  } else if (type === 'undead' || name.toLowerCase().includes('vampire') || name.toLowerCase().includes('lich')) {
    lair = 'Its lair is a place of darkness and decay, where the boundary between life and death grows thin. Ancient crypts and forgotten chambers echo with whispers of the damned.';
  } else if (type === 'aberration') {
    lair = 'The creature\'s lair defies natural law, with impossible geometry and reality-bending phenomena. Those who enter risk their sanity as much as their lives.';
  } else if (type === 'fiend') {
    lair = 'Its lair reeks of brimstone and corruption, a fragment of the lower planes brought into the mortal world. The very air burns with unholy power.';
  } else if (type === 'celestial') {
    lair = 'The celestial\'s sanctum radiates divine energy, a place of light and peace amidst a troubled world. Evil creatures find it physically painful to enter.';
  } else {
    lair = `${name}\'s lair reflects its nature and provides strategic advantages in combat. It has been carefully prepared to give the creature every advantage against intruders.`;
  }

  // Apply setting tone if available
  if (setting) {
    lair = applySettingTone(lair, setting);
  }

  return lair;
}

/**
 * Apply setting-specific tone to text
 * (Simplified version - can be enhanced with full tone-applicator integration)
 */
function applySettingTone(text: string, setting: SettingDocument): string {
  const tone = setting.toneDescriptors[0]?.toLowerCase() || 'neutral';

  // Gothic/dark tone enhancements
  if (tone.includes('dark') || tone.includes('gothic') || tone.includes('ominous')) {
    text = text.replace(/eyes/g, 'hollow eyes');
    text = text.replace(/presence/g, 'dread presence');
    text = text.replace(/aura/g, 'unholy aura');
  }

  // Comedic tone enhancements
  if (tone.includes('comedic') || tone.includes('humorous') || tone.includes('whimsical')) {
    text = text.replace(/strikes with multiple attacks/g, 'flails about with multiple attacks');
    text = text.replace(/ruthlessness/g, 'ruthlessness (or at least what it thinks is ruthlessness)');
  }

  // Heroic tone enhancements
  if (tone.includes('heroic') || tone.includes('epic')) {
    text = text.replace(/creature/g, 'legendary creature');
    text = text.replace(/In combat/g, 'In glorious combat');
  }

  return text;
}

/**
 * Capitalize first letter of string
 */
function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
