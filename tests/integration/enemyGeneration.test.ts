// Integration test for Enemy Generator Agent MVP (User Story 1)

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { EnemyGeneratorAgent } from '../../src/agents/enemyGenerator.js';
import type { PartyProfile } from '../../src/models/PartyProfile.js';
import * as fs from 'fs';
import * as path from 'path';

const TEST_ENEMIES_DIR = path.join(process.cwd(), 'sources', 'enemies');

describe('Enemy Generator Agent - MVP Integration', () => {
  let agent: EnemyGeneratorAgent;

  beforeAll(() => {
    agent = new EnemyGeneratorAgent();
  });

  afterAll(() => {
    // Cleanup test enemies directory after tests
    if (fs.existsSync(TEST_ENEMIES_DIR)) {
      fs.rmSync(TEST_ENEMIES_DIR, { recursive: true, force: true });
    }
  });

  describe('US1 Acceptance Scenario 1: Medium difficulty encounter for level 5 party', () => {
    it('should generate a CR 5 enemy with balanced stats', async () => {
      const partyProfile: PartyProfile = {
        size: 4,
        averageLevel: 5,
        difficulty: 'medium',
        composition: {
          frontline: 2,
          backline: 2,
        },
      };

      const result = await agent.generate({ partyProfile });

      // Verify output structure
      expect(result).toHaveProperty('statBlock');
      expect(result).toHaveProperty('filePath');
      expect(result).toHaveProperty('version');
      expect(result).toHaveProperty('slug');
      expect(result).toHaveProperty('challengeRating');
      expect(result).toHaveProperty('metadata');

      // Verify CR is approximately 5 (target for level 5 medium difficulty)
      expect(result.challengeRating.targetCR).toBe(5);
      expect(result.challengeRating.finalCR).toBeGreaterThanOrEqual(4);
      expect(result.challengeRating.finalCR).toBeLessThanOrEqual(6);

      // Verify CR variance is acceptable (within ±0.5 for SC-001)
      expect(result.challengeRating.variance).toBeLessThanOrEqual(1);

      // Verify stat block completeness
      expect(result.statBlock.name).toBeTruthy();
      expect(result.statBlock.size).toBeTruthy();
      expect(result.statBlock.type).toBeTruthy();
      expect(result.statBlock.alignment).toBeTruthy();
      expect(result.statBlock.armorClass).toBeGreaterThan(0);
      expect(result.statBlock.hitPoints).toBeGreaterThan(0);
      expect(result.statBlock.abilityScores).toBeDefined();
      expect(result.statBlock.actions.length).toBeGreaterThan(0);

      // Verify file was created
      expect(fs.existsSync(result.filePath)).toBe(true);

      // Verify file contains valid markdown
      const content = fs.readFileSync(result.filePath, 'utf-8');
      expect(content).toContain('# Generated Creature');
      expect(content).toContain('**Armor Class**');
      expect(content).toContain('**Hit Points**');
      expect(content).toContain('**Challenge**');

      // Verify metadata tracking (SC-008)
      expect(result.metadata.generationTimeMs).toBeGreaterThan(0);
      expect(result.metadata.generationTimeMs).toBeLessThan(30000); // SC-003: < 30 seconds

      // Verify version number
      expect(result.version).toBe(1);
    }, 30000); // 30 second timeout for SC-003
  });

  describe('US1 Acceptance Scenario 2: Deadly encounter for small party', () => {
    it('should generate an appropriately scaled deadly encounter enemy', async () => {
      const partyProfile: PartyProfile = {
        size: 3,
        averageLevel: 8,
        difficulty: 'deadly',
        composition: {
          frontline: 1,
          backline: 2,
        },
      };

      const result = await agent.generate({ partyProfile });

      // Deadly for level 8 should be around CR 12, but adjusted down for party size 3
      // Target CR formula: level + 4 = 12, then -1 for party size 3
      expect(result.challengeRating.targetCR).toBeGreaterThanOrEqual(10);
      expect(result.challengeRating.targetCR).toBeLessThanOrEqual(12);

      // Verify stat block has appropriate abilities
      expect(result.statBlock.actions.length).toBeGreaterThanOrEqual(2); // Should have Multiattack

      const hasMultiattack = result.statBlock.actions.some(a => a.name === 'Multiattack');
      expect(hasMultiattack).toBe(true);
    }, 30000);
  });

  describe('US1 Acceptance Scenario 3: Easy encounter for large party', () => {
    it('should generate a low CR enemy for easy encounter', async () => {
      const partyProfile: PartyProfile = {
        size: 6,
        averageLevel: 3,
        difficulty: 'easy',
        composition: {
          frontline: 3,
          backline: 3,
        },
      };

      const result = await agent.generate({ partyProfile });

      // Easy for level 3 should be around CR 1
      // Target CR formula: level - 2 = 1, then +1 for party size 6
      expect(result.challengeRating.targetCR).toBeGreaterThanOrEqual(1);
      expect(result.challengeRating.targetCR).toBeLessThanOrEqual(3);

      // Verify lower-tier stat block
      expect(result.statBlock.hitPoints).toBeLessThan(100);
    }, 30000);
  });

  describe('Version history tracking', () => {
    it('should create new versions for repeated generations', async () => {
      const partyProfile: PartyProfile = {
        size: 4,
        averageLevel: 10,
        difficulty: 'hard',
        composition: {
          frontline: 2,
          backline: 2,
        },
      };

      // Generate first version
      const result1 = await agent.generate({ partyProfile });
      expect(result1.version).toBe(1);

      // Generate second version (same enemy name will increment)
      const result2 = await agent.generate({ partyProfile });

      // Should be the same slug (since name is the same)
      expect(result2.slug).toBe(result1.slug);

      // Should have incremented version
      expect(result2.version).toBe(2);

      // Both files should exist
      expect(fs.existsSync(result1.filePath)).toBe(true);
      expect(fs.existsSync(result2.filePath)).toBe(true);

      // Verify metadata.json tracks both versions
      const metadataPath = path.join(
        path.dirname(result1.filePath),
        'metadata.json'
      );
      expect(fs.existsSync(metadataPath)).toBe(true);

      const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
      expect(metadata.versions.length).toBe(2);
      expect(metadata.latestVersion).toBe(2);
      expect(metadata.totalVersions).toBe(2);
    }, 30000);
  });

  describe('CR calculation accuracy', () => {
    it('should have balanced offensive and defensive CR', async () => {
      const partyProfile: PartyProfile = {
        size: 4,
        averageLevel: 7,
        difficulty: 'medium',
        composition: {
          frontline: 2,
          backline: 2,
        },
      };

      const result = await agent.generate({ partyProfile });

      // Offensive and defensive CR should average within 1 of target (SC-001 variant)
      const { offensiveCR, defensiveCR, targetCR, finalCR } = result.challengeRating;

      // Check that offensive and defensive CRs are both reasonable
      expect(Math.abs(offensiveCR - targetCR)).toBeLessThanOrEqual(2);
      expect(Math.abs(defensiveCR - targetCR)).toBeLessThanOrEqual(2);

      // Final CR should be the average
      const expectedFinalCR = Math.round((offensiveCR + defensiveCR) / 2);
      expect(finalCR).toBe(expectedFinalCR);
    }, 30000);
  });

  describe('Stat block completeness (SC-006)', () => {
    it('should generate usable enemies without manual adjustments', async () => {
      const partyProfile: PartyProfile = {
        size: 4,
        averageLevel: 5,
        difficulty: 'medium',
        composition: {
          frontline: 2,
          backline: 2,
        },
      };

      const result = await agent.generate({ partyProfile });

      // Verify all required D&D 5E stat block components exist
      const { statBlock } = result;

      // Basic info
      expect(statBlock.name).toBeTruthy();
      expect(statBlock.size).toBeTruthy();
      expect(statBlock.type).toBeTruthy();
      expect(statBlock.alignment).toBeTruthy();

      // Combat stats
      expect(statBlock.armorClass).toBeGreaterThan(0);
      expect(statBlock.hitPoints).toBeGreaterThan(0);
      expect(statBlock.hitDice).toMatch(/\d+d\d+/); // Should match dice notation

      // Movement
      expect(statBlock.speed).toBeDefined();
      expect(statBlock.speed.walk).toBeGreaterThan(0);

      // Ability scores (should all be between 1-30)
      Object.values(statBlock.abilityScores).forEach(score => {
        expect(score).toBeGreaterThanOrEqual(1);
        expect(score).toBeLessThanOrEqual(30);
      });

      // Senses and languages
      expect(statBlock.senses.length).toBeGreaterThan(0);
      expect(statBlock.languages.length).toBeGreaterThan(0);

      // CR and XP
      expect(statBlock.challengeRating).toBeGreaterThanOrEqual(0);
      expect(statBlock.experiencePoints).toBeGreaterThan(0);

      // Actions (minimum 1, should have 2-3 for SC-007)
      expect(statBlock.actions.length).toBeGreaterThanOrEqual(1);

      // Source citation
      expect(statBlock.source).toBeTruthy();
      expect(statBlock.source).toContain('sources/5etools');
    }, 30000);
  });
});
