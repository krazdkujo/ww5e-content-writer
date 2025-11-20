# Quickstart: Enemy Generator Agent

**Feature**: Enemy Generator Agent (002-enemy-generator)
**Audience**: Developers implementing or extending the enemy generator
**Prerequisites**: Node.js LTS, TypeScript, familiarity with D&D 5E CR rules

## Overview

The Enemy Generator Agent creates balanced D&D 5E enemies using Challenge Rating (CR) calculations from the Dungeon Master's Guide. This guide walks through setting up, using, and extending the agent.

## Installation

```bash
# Clone repository (if not already done)
git clone https://github.com/your-org/ww5e-content-writer.git
cd ww5e-content-writer

# Checkout enemy generator feature branch
git checkout 002-enemy-generator

# Install dependencies
npm install

# Verify TypeScript compilation
npm run build

# Run tests
npm test
```

## Quick Usage

### Basic Enemy Generation

```typescript
import { EnemyGeneratorAgent } from './src/agents/enemyGenerator';

// Initialize agent
const agent = new EnemyGeneratorAgent();

// Generate enemy for a level 5 party
const result = await agent.execute({
  partyProfile: {
    size: 4,
    averageLevel: 5,
    difficulty: "medium"
  }
});

console.log(result.statBlock);  // Markdown stat block
console.log(`Saved to: ${result.filePath}`);
console.log(`CR: ${result.challengeRating.finalCR}`);
console.log(`Warnings: ${result.warnings.length}`);
```

### Themed Enemy with Template

```typescript
// Generate a fire elemental tank
const result = await agent.execute({
  partyProfile: {
    size: 4,
    averageLevel: 8,
    difficulty: "hard"
  },
  template: {
    theme: "fire elemental tank",
    creatureType: "elemental",
    size: "Large",
    damageTypes: ["fire", "bludgeoning"],
    immunities: ["fire", "poison"],
    vulnerabilities: ["cold"],
    combatRole: "tank",
    customAbilities: [
      {
        name: "Heat Aura",
        description: "Any creature that starts its turn within 10 feet of the elemental takes 5 (1d10) fire damage.",
        type: "trait"
      }
    ]
  }
});
```

### Custom Abilities with Warnings

```typescript
// Custom ability that will trigger balance warnings
const result = await agent.execute({
  partyProfile: {
    size: 4,
    averageLevel: 10,
    difficulty: "deadly"
  },
  template: {
    theme: "death knight",
    customAbilities: [
      {
        name: "Death Touch",
        description: "The death knight's touch instantly kills any creature with fewer than 50 hit points.",
        type: "action"
      }
    ]
  }
});

// Check warnings
result.warnings.forEach(warning => {
  console.log(`[${warning.severity.toUpperCase()}] ${warning.message}`);
  if (warning.suggestion) {
    console.log(`  Suggestion: ${warning.suggestion}`);
  }
});
```

## Project Structure

```text
src/
├── agents/
│   └── enemyGenerator.ts         # Main entry point
├── models/
│   ├── EnemyStatBlock.ts          # Core data model
│   ├── PartyProfile.ts
│   ├── EnemyTemplate.ts
│   └── ChallengeRating.ts
├── services/
│   ├── crCalculator.ts            # CR calculation logic
│   ├── themeResolver.ts           # Template resolution
│   ├── statBlockGenerator.ts     # Stat block generation
│   ├── versionHistory.ts          # Version management
│   └── balanceValidator.ts        # Balance warning generation
└── utils/
    ├── markdownFormatter.ts       # Markdown formatting
    ├── fileStorage.ts             # File operations
    └── citations.ts               # 5e.tools references
```

## Core Concepts

### 1. CR Calculation

The agent uses DMG Chapter 9 formulas:

```typescript
// Defensive CR = lookup(HP) + adjust(AC)
// Offensive CR = lookup(DPR) + adjust(AttackBonus)
// Final CR = round((Defensive + Offensive) / 2)

const cr = calculateCR({
  hp: 102,
  ac: 15,
  damagePerRound: 30,
  attackBonus: 6
});

console.log(cr);
// {
//   targetCR: 5,
//   offensiveCR: 5,
//   defensiveCR: 5,
//   finalCR: 5,
//   proficiencyBonus: 3,
//   isBalanced: true,
//   variance: 0
// }
```

### 2. Theme Resolution

Themes cascade from most specific to most general:

```typescript
// Resolution order:
// 1. Custom template (highest priority)
// 2. Default theme from settings/default-theme.json
// 3. Fallback hardcoded defaults (lowest priority)

const theme = resolveTheme(
  customTemplate,    // Optional user template
  defaultTheme       // From settings
);
```

### 3. Version History

All generated enemies are versioned automatically:

```text
sources/enemies/fire-elemental-tank/
├── v1.md           # First generation
├── v2.md           # After tweaking
├── v3.md           # Latest version
├── latest.md       # Symlink to v3.md
└── metadata.json   # Version index
```

```typescript
// Load version history
const history = await versionHistory.getHistory("fire-elemental-tank");
console.log(history.versions);  // Array of all versions

// Rollback to version 2
await versionHistory.rollback("fire-elemental-tank", 2);
```

## Common Tasks

### Task 1: Add a New Balance Validation Rule

```typescript
// src/services/balanceValidator.ts

const NEW_RULE: WarningRule = {
  id: "unlimited-uses",
  check: (ability) => ability.description.includes("unlimited uses") || ability.description.includes("at will"),
  generateWarning: (ability, cr) => ({
    severity: "warning",
    category: "utility",
    abilityName: ability.name,
    message: `Unlimited use abilities typically restricted to lower-power effects at CR ${cr}`,
    suggestion: "Consider adding recharge (5-6) or limiting uses to proficiency bonus per long rest",
    ruleViolated: "DMG p.280 - Recharge mechanics"
  })
};

// Add to BALANCE_RULES array
export const BALANCE_RULES = [
  INSTANT_KILL_RULE,
  TELEPORT_RANGE_RULE,
  NEW_RULE,  // Your new rule
  // ... other rules
];
```

### Task 2: Customize Markdown Stat Block Format

```typescript
// src/utils/markdownFormatter.ts

export function formatStatBlock(enemy: EnemyStatBlock): string {
  return `# ${enemy.name}

*${enemy.size} ${enemy.type}, ${enemy.alignment}*

---

**Armor Class** ${enemy.armorClass}${enemy.acSource ? ` (${enemy.acSource})` : ''}
**Hit Points** ${enemy.hitPoints} (${enemy.hitDice})
**Speed** ${formatSpeeds(enemy.speed)}

---

${formatAbilityScores(enemy.abilityScores)}

---

${formatDefenses(enemy)}
${formatSenses(enemy)}
${formatLanguages(enemy.languages)}
**Challenge** ${enemy.challengeRating} (${enemy.experiencePoints} XP)

---

${formatTraits(enemy.traits)}

## Actions

${formatActions(enemy.actions)}

${enemy.reactions ? `## Reactions\n\n${formatActions(enemy.reactions)}` : ''}
${enemy.legendaryActions ? formatLegendaryActions(enemy.legendaryActions) : ''}
`;
}
```

### Task 3: Extend Theme System with New Properties

```typescript
// src/models/EnemyTemplate.ts

interface EnemyTemplate {
  theme: string;
  // ... existing properties ...

  // NEW: Add spellcasting preferences
  spellcasting?: {
    ability: "intelligence" | "wisdom" | "charisma";
    spellLevel: number;  // Maximum spell level (1-9)
    spellList: string[]; // Preferred spells
  };
}

// src/services/themeResolver.ts

function resolveTheme(template?: EnemyTemplate, settings?: DefaultTheme): ThemeGuidance {
  return {
    // ... existing theme properties ...

    // NEW: Resolve spellcasting
    spellcasting: template?.spellcasting ?? settings?.defaultSpellcasting ?? null
  };
}
```

### Task 4: Add CR Calculation Logging

```typescript
// src/services/crCalculator.ts

export function calculateCR(stats: EnemyStats, options?: { debug?: boolean }): ChallengeRating {
  const defensiveCR = calculateDefensiveCR(stats.hp, stats.ac);
  const offensiveCR = calculateOffensiveCR(stats.damagePerRound, stats.attackBonus);
  const finalCR = Math.round((defensiveCR + offensiveCR) / 2);

  if (options?.debug) {
    console.log(`[CR Calculation]`);
    console.log(`  HP: ${stats.hp} → Defensive CR: ${defensiveCR}`);
    console.log(`  AC: ${stats.ac} (adjustment: ${calculateACModifier(stats.ac, defensiveCR)})`);
    console.log(`  DPR: ${stats.damagePerRound} → Offensive CR: ${offensiveCR}`);
    console.log(`  Attack: +${stats.attackBonus} (adjustment: ${calculateAttackModifier(stats.attackBonus, offensiveCR)})`);
    console.log(`  Final CR: ${finalCR}`);
  }

  return { targetCR, offensiveCR, defensiveCR, finalCR, /* ... */ };
}
```

## Testing

### Unit Tests

```typescript
// tests/unit/crCalculator.test.ts

describe('CR Calculator', () => {
  it('calculates CR 5 enemy correctly', () => {
    const result = calculateCR({
      hp: 102,
      ac: 15,
      damagePerRound: 30,
      attackBonus: 6
    });

    expect(result.finalCR).toBe(5);
    expect(result.offensiveCR).toBe(5);
    expect(result.defensiveCR).toBe(5);
  });

  it('handles high AC adjustment', () => {
    const result = calculateCR({
      hp: 100,    // CR 5 HP
      ac: 19,     // +4 AC above CR 5 expected (15)
      damagePerRound: 30,
      attackBonus: 6
    });

    // AC adjustment: +4 / 2 = +2 CR
    expect(result.defensiveCR).toBe(7);  // 5 + 2
  });
});
```

### Integration Tests

```typescript
// tests/integration/enemyGeneration.test.ts

describe('Enemy Generation', () => {
  let agent: EnemyGeneratorAgent;

  beforeEach(() => {
    agent = new EnemyGeneratorAgent();
    // Clean test directory
    fs.rmSync('sources/enemies/test-enemy', { recursive: true, force: true });
  });

  it('generates enemy with correct CR', async () => {
    const result = await agent.execute({
      partyProfile: { size: 4, averageLevel: 5, difficulty: "medium" }
    });

    expect(result.challengeRating.finalCR).toBeCloseTo(5, 0.5);
    expect(result.challengeRating.isBalanced).toBe(true);
  });

  it('saves version history correctly', async () => {
    // First generation
    await agent.execute({
      partyProfile: { size: 4, averageLevel: 5, difficulty: "medium" }
    });

    // Second generation
    await agent.execute({
      partyProfile: { size: 4, averageLevel: 6, difficulty: "hard" }
    });

    const history = await versionHistory.getHistory("test-enemy");
    expect(history.totalVersions).toBe(2);
    expect(history.latestVersion).toBe(2);
  });
});
```

### Contract Tests

```typescript
// tests/contract/enemyGenerator.contract.test.ts

import Ajv from 'ajv';
import inputSchema from '../../../specs/002-enemy-generator/contracts/enemy-generator-input.schema.json';
import outputSchema from '../../../specs/002-enemy-generator/contracts/enemy-generator-output.schema.json';

const ajv = new Ajv();
const validateInput = ajv.compile(inputSchema);
const validateOutput = ajv.compile(outputSchema);

describe('Enemy Generator Contract', () => {
  it('accepts valid input', () => {
    const input = {
      partyProfile: { size: 4, averageLevel: 5, difficulty: "medium" }
    };

    expect(validateInput(input)).toBe(true);
  });

  it('produces valid output', async () => {
    const agent = new EnemyGeneratorAgent();
    const result = await agent.execute({
      partyProfile: { size: 4, averageLevel: 5, difficulty: "medium" }
    });

    expect(validateOutput(result)).toBe(true);
  });
});
```

## Troubleshooting

### Issue: CR variance exceeds ±0.5

**Symptom**: `result.challengeRating.isBalanced === false`

**Solution**:
1. Check if custom abilities are overbudget:
   ```typescript
   console.log(result.warnings.filter(w => w.category === "overpowered"));
   ```
2. Adjust stats or remove problematic custom abilities
3. Use debug mode to see CR calculation breakdown:
   ```typescript
   const cr = calculateCR(stats, { debug: true });
   ```

### Issue: Balance warnings not appearing

**Symptom**: Custom ability should trigger warning but doesn't

**Solution**:
1. Check validation rules in `src/services/balanceValidator.ts`
2. Test rule regex manually:
   ```typescript
   const testAbility = { name: "Test", description: "instant kill", type: "action" };
   const rule = INSTANT_KILL_RULE;
   console.log(rule.check(testAbility));  // Should return true
   ```
3. Add new rule if pattern not covered

### Issue: Version history not saving

**Symptom**: `result.version` stays at 1, no version files created

**Solution**:
1. Check sources directory exists and is writable:
   ```bash
   mkdir -p sources/enemies
   chmod +w sources/enemies
   ```
2. Check file permissions on Windows:
   ```powershell
   icacls sources\enemies /grant Users:F
   ```
3. Enable debug logging:
   ```typescript
   versionHistory.setDebug(true);
   ```

### Issue: Default theme not loading

**Symptom**: Theme always uses fallback defaults

**Solution**:
1. Verify `settings/default-theme.json` exists
2. Check JSON is valid:
   ```bash
   node -e "JSON.parse(require('fs').readFileSync('settings/default-theme.json', 'utf-8'))"
   ```
3. Check schema matches `DefaultTheme` interface in `src/models/EnemyTemplate.ts`

## Performance Optimization

### Caching CR Tables

```typescript
// Agent instance caches CR tables
const agent = new EnemyGeneratorAgent();  // Loads CR tables once

// Reuse agent for multiple generations
for (let i = 0; i < 10; i++) {
  await agent.execute({ /* params */ });  // No reload of CR tables
}
```

### Parallel Generation

```typescript
// Generate multiple enemies in parallel
const agent = new EnemyGeneratorAgent();

const [boss, minion1, minion2] = await Promise.all([
  agent.execute({ partyProfile: { size: 4, averageLevel: 10, difficulty: "deadly" } }),
  agent.execute({ partyProfile: { size: 4, averageLevel: 10, difficulty: "easy" } }),
  agent.execute({ partyProfile: { size: 4, averageLevel: 10, difficulty: "easy" } })
]);
```

### Batch Operations

```typescript
// Batch version history lookups
const slugs = ["fire-elemental", "vampire-lord", "dragon-wyrmling"];
const histories = await Promise.all(slugs.map(slug => versionHistory.getHistory(slug)));
```

## Next Steps

- **Implement the agent**: Follow `tasks.md` (generated by `/speckit.tasks`)
- **Read contracts**: Review JSON schemas in `contracts/`
- **Explore data model**: See `data-model.md` for entity relationships
- **Understand research**: Read `research.md` for technology decisions

## Resources

- **D&D 5E CR Rules**: DMG Chapter 9 (p.274-279)
- **5e.tools CR Calculator**: https://5e.tools.com/dmscreen.html#crcalc
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **Claude Code Agent SDK**: https://claude.com/docs/agent-sdk
- **Project Constitution**: `.specify/memory/constitution.md`

## Support

For questions or issues:
1. Check this quickstart guide first
2. Review `data-model.md` and `research.md`
3. Run contract tests to verify I/O
4. Open an issue on GitHub with debug logs
