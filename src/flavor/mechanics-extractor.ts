/**
 * Mechanical Data Extractor
 *
 * Extracts all mechanical values from D&D content (stat blocks, spells, items)
 * for preservation validation. Ensures flavor agent doesn't alter game mechanics.
 */

/**
 * Extracted mechanical data from monster stat block
 */
export interface MonsterMechanics {
  name: string;
  armorClass: number[];
  hitPoints: number;
  hitPointsFormula?: string;
  speed: Record<string, number | string>;
  abilityScores: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  abilityModifiers: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  challengeRating: number | string;
  proficiencyBonus?: number;
  savingThrows?: Record<string, number>;
  skills?: Record<string, number>;
  damageResistances?: string[];
  damageImmunities?: string[];
  damageVulnerabilities?: string[];
  conditionImmunities?: string[];
  senses?: string[];
  languages?: string[];
  traits?: MechanicalTrait[];
  actions?: MechanicalAction[];
  legendaryActions?: MechanicalAction[];
  reactions?: MechanicalAction[];
}

/**
 * Trait with mechanical components
 */
export interface MechanicalTrait {
  name: string;
  description: string;
  // Extract numbers for validation (damage, ranges, DCs, etc.)
  numericalValues: number[];
}

/**
 * Action with mechanical components
 */
export interface MechanicalAction {
  name: string;
  description: string;
  attackBonus?: number;
  damageFormula?: string;
  saveDC?: number;
  range?: number;
  // All numerical values for validation
  numericalValues: number[];
}

/**
 * Extracted mechanical data from spell
 */
export interface SpellMechanics {
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  components: {
    verbal: boolean;
    somatic: boolean;
    material?: string;
  };
  duration: string;
  saveDC?: number;
  attackBonus?: number;
  damageFormula?: string;
  numericalValues: number[];
}

/**
 * Extracted mechanical data from item
 */
export interface ItemMechanics {
  name: string;
  type: string;
  rarity: string;
  weight?: number;
  value?: number;
  armorClass?: number;
  attackBonus?: number;
  damageFormula?: string;
  numericalValues: number[];
}

/**
 * Extract monster mechanical data from markdown content
 */
export function extractMonsterMechanics(content: string): MonsterMechanics {
  // Extract name from first heading
  const nameMatch = content.match(/^#\s+(.+?)$/m);
  const name = nameMatch ? nameMatch[1].trim() : '';

  // Extract AC
  const acMatch = content.match(/\*\*Armor Class\*\*:?\s*(\d+(?:,\s*\d+)*)/i);
  const armorClass = acMatch
    ? acMatch[1].split(',').map(ac => parseInt(ac.trim(), 10))
    : [];

  // Extract HP
  const hpMatch = content.match(/\*\*Hit Points\*\*:?\s*(\d+)\s*(?:\(([^)]+)\))?/i);
  const hitPoints = hpMatch ? parseInt(hpMatch[1], 10) : 0;
  const hitPointsFormula = hpMatch ? hpMatch[2] : undefined;

  // Extract speed
  const speedMatch = content.match(/\*\*Speed\*\*:?\s*(.+?)(?:\n|$)/i);
  const speed: Record<string, number | string> = {};
  if (speedMatch) {
    const speedStr = speedMatch[1].trim();
    const speedParts = speedStr.split(',');
    for (const part of speedParts) {
      const match = part.trim().match(/(\w+)\s+(\d+)\s*ft/);
      if (match) {
        const [, type, value] = match;
        speed[type.toLowerCase()] = parseInt(value, 10);
      }
    }
  }

  // Extract ability scores
  const abilityScores = extractAbilityScores(content);
  const abilityModifiers = calculateModifiers(abilityScores);

  // Extract CR
  const crMatch = content.match(/\*\*Challenge Rating\*\*:?\s*(\d+(?:\/\d+)?)/i);
  const challengeRating = crMatch ? parseCR(crMatch[1]) : 0;

  // Extract skills
  const skills = extractSkills(content);

  // Extract resistances/immunities/vulnerabilities
  const damageResistances = extractList(content, /\*\*Damage Resistances\*\*:?\s*(.+?)(?:\n|$)/i);
  const damageImmunities = extractList(content, /\*\*Damage Immunities\*\*:?\s*(.+?)(?:\n|$)/i);
  const damageVulnerabilities = extractList(content, /\*\*Damage Vulnerabilities\*\*:?\s*(.+?)(?:\n|$)/i);
  const conditionImmunities = extractList(content, /\*\*Condition Immunities\*\*:?\s*(.+?)(?:\n|$)/i);

  // Extract senses
  const senses = extractList(content, /\*\*Senses\*\*:?\s*(.+?)(?:\n|$)/i);

  // Extract languages
  const languages = extractList(content, /\*\*Languages\*\*:?\s*(.+?)(?:\n|$)/i);

  // Extract traits, actions, legendary actions
  const traits = extractTraits(content);
  const actions = extractActions(content, '## Actions');
  const legendaryActions = extractActions(content, '## Legendary Actions');
  const reactions = extractActions(content, '## Reactions');

  return {
    name,
    armorClass,
    hitPoints,
    hitPointsFormula,
    speed,
    abilityScores,
    abilityModifiers,
    challengeRating,
    skills,
    damageResistances,
    damageImmunities,
    damageVulnerabilities,
    conditionImmunities,
    senses,
    languages,
    traits,
    actions,
    legendaryActions,
    reactions
  };
}

/**
 * Extract ability scores from markdown table or inline format
 */
function extractAbilityScores(content: string): MonsterMechanics['abilityScores'] {
  const abilities = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

  // Try table format first
  const tableMatch = content.match(/\|\s*STR\s*\|\s*DEX\s*\|\s*CON\s*\|\s*INT\s*\|\s*WIS\s*\|\s*CHA\s*\|[\s\S]*?\|\s*(\d+)[^|]*\|\s*(\d+)[^|]*\|\s*(\d+)[^|]*\|\s*(\d+)[^|]*\|\s*(\d+)[^|]*\|\s*(\d+)[^|]*\|/i);

  if (tableMatch) {
    abilities.str = parseInt(tableMatch[1], 10);
    abilities.dex = parseInt(tableMatch[2], 10);
    abilities.con = parseInt(tableMatch[3], 10);
    abilities.int = parseInt(tableMatch[4], 10);
    abilities.wis = parseInt(tableMatch[5], 10);
    abilities.cha = parseInt(tableMatch[6], 10);
    return abilities;
  }

  // Try inline format
  const inline = [
    { key: 'str' as const, regex: /\*\*STR\*\*:?\s*(\d+)/i },
    { key: 'dex' as const, regex: /\*\*DEX\*\*:?\s*(\d+)/i },
    { key: 'con' as const, regex: /\*\*CON\*\*:?\s*(\d+)/i },
    { key: 'int' as const, regex: /\*\*INT\*\*:?\s*(\d+)/i },
    { key: 'wis' as const, regex: /\*\*WIS\*\*:?\s*(\d+)/i },
    { key: 'cha' as const, regex: /\*\*CHA\*\*:?\s*(\d+)/i }
  ];

  for (const { key, regex } of inline) {
    const match = content.match(regex);
    if (match) {
      abilities[key] = parseInt(match[1], 10);
    }
  }

  return abilities;
}

/**
 * Calculate ability modifiers from scores
 */
function calculateModifiers(scores: MonsterMechanics['abilityScores']): MonsterMechanics['abilityModifiers'] {
  return {
    str: Math.floor((scores.str - 10) / 2),
    dex: Math.floor((scores.dex - 10) / 2),
    con: Math.floor((scores.con - 10) / 2),
    int: Math.floor((scores.int - 10) / 2),
    wis: Math.floor((scores.wis - 10) / 2),
    cha: Math.floor((scores.cha - 10) / 2)
  };
}

/**
 * Parse challenge rating (handles fractions like "1/2")
 */
function parseCR(crStr: string): number | string {
  if (crStr.includes('/')) {
    return crStr; // Keep as string for fractions
  }
  return parseInt(crStr, 10);
}

/**
 * Extract skills with bonuses
 */
function extractSkills(content: string): Record<string, number> | undefined {
  const skillsMatch = content.match(/\*\*Skills\*\*:?\s*(.+?)(?:\n|$)/i);
  if (!skillsMatch) return undefined;

  const skills: Record<string, number> = {};
  const skillPairs = skillsMatch[1].split(',');

  for (const pair of skillPairs) {
    const match = pair.trim().match(/([A-Za-z\s]+)\s+([+-]\d+)/);
    if (match) {
      const [, skillName, bonus] = match;
      skills[skillName.trim().toLowerCase()] = parseInt(bonus, 10);
    }
  }

  return Object.keys(skills).length > 0 ? skills : undefined;
}

/**
 * Extract comma-separated list
 */
function extractList(content: string, regex: RegExp): string[] | undefined {
  const match = content.match(regex);
  if (!match) return undefined;

  const items = match[1].split(',').map(item => item.trim()).filter(Boolean);
  return items.length > 0 ? items : undefined;
}

/**
 * Extract traits
 */
function extractTraits(content: string): MechanicalTrait[] | undefined {
  const traitsSection = extractSection(content, '## Traits');
  if (!traitsSection) return undefined;

  return extractAbilities(traitsSection);
}

/**
 * Extract actions from a section
 */
function extractActions(content: string, sectionHeading: string): MechanicalAction[] | undefined {
  const section = extractSection(content, sectionHeading);
  if (!section) return undefined;

  return extractAbilities(section);
}

/**
 * Extract abilities (traits/actions) with mechanical values
 */
function extractAbilities(sectionContent: string): any[] {
  const abilities: any[] = [];
  const abilityBlocks = sectionContent.split(/(?=^\*\*[A-Z])/m);

  for (const block of abilityBlocks) {
    const nameMatch = block.match(/^\*\*(.+?)\*\*[.:]/);
    if (!nameMatch) continue;

    const name = nameMatch[1].trim();
    const description = block.slice(nameMatch[0].length).trim();

    // Extract all numbers from description
    const numericalValues = [...description.matchAll(/\d+/g)].map(m => parseInt(m[0], 10));

    // Extract specific mechanical components
    const attackBonus = extractAttackBonus(description);
    const damageFormula = extractDamageFormula(description);
    const saveDC = extractSaveDC(description);
    const range = extractRange(description);

    abilities.push({
      name,
      description,
      attackBonus,
      damageFormula,
      saveDC,
      range,
      numericalValues
    });
  }

  return abilities.length > 0 ? abilities : ([] as any);
}

/**
 * Extract attack bonus (e.g., "+9 to hit")
 */
function extractAttackBonus(text: string): number | undefined {
  const match = text.match(/([+-]\d+)\s+to\s+hit/i);
  return match ? parseInt(match[1], 10) : undefined;
}

/**
 * Extract damage formula (e.g., "8 (1d8 + 4)")
 */
function extractDamageFormula(text: string): string | undefined {
  const match = text.match(/\d+\s*\(([^)]+)\)/);
  return match ? match[1] : undefined;
}

/**
 * Extract save DC (e.g., "DC 15")
 */
function extractSaveDC(text: string): number | undefined {
  const match = text.match(/DC\s+(\d+)/i);
  return match ? parseInt(match[1], 10) : undefined;
}

/**
 * Extract range (e.g., "reach 5 ft.")
 */
function extractRange(text: string): number | undefined {
  const match = text.match(/(?:reach|range)\s+(\d+)\s+ft/i);
  return match ? parseInt(match[1], 10) : undefined;
}

/**
 * Extract markdown section
 */
function extractSection(content: string, heading: string): string | null {
  const headingRegex = new RegExp(`^${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm');
  const match = content.match(headingRegex);

  if (!match) return null;

  const startIndex = match.index! + match[0].length;
  const remainingContent = content.slice(startIndex);

  // Find next heading at same level
  const nextHeadingMatch = remainingContent.match(/^##\s+/m);
  const endIndex = nextHeadingMatch ? nextHeadingMatch.index : remainingContent.length;

  return remainingContent.slice(0, endIndex).trim();
}
