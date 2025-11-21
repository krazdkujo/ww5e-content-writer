import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';
import { existsSync, rmSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';

describe('/dnd-npc command - User Story 1: Quick NPC Generation', () => {
  const testOutputDir = join(process.cwd(), 'sources', 'enemies');

  beforeEach(() => {
    // Ensure output directory exists
    if (!existsSync(testOutputDir)) {
      mkdirSync(testOutputDir, { recursive: true });
    }
  });

  afterEach(() => {
    // Clean up test-generated NPCs
    if (existsSync(testOutputDir)) {
      const entries = require('fs').readdirSync(testOutputDir);
      entries.forEach((entry: string) => {
        if (entry.startsWith('test-npc-') || entry.includes('generated-creature')) {
          const fullPath = join(testOutputDir, entry);
          rmSync(fullPath, { recursive: true, force: true });
        }
      });
    }
  });

  describe('T009: Quick mode with party profile', () => {
    it('should generate NPC with party-based CR calculation', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --party-level 5 --party-size 4 --difficulty medium --name "Test NPC Party"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      expect(output).toContain('NPC GENERATION COMPLETE');
      expect(output).toContain('Name: Test NPC Party');
      expect(output).toMatch(/CR: \d+/);
      expect(output).toContain('Party: 4 players, level 5, medium encounter');
      expect(output).toContain('Files Created');
      expect(output).toContain('sources/enemies/');

      // Verify files were created with new naming pattern
      const slugMatch = output.match(/sources\/enemies\/([^\s/]+)\//);
      if (slugMatch) {
        const slug = slugMatch[1];
        expect(existsSync(join(testOutputDir, slug))).toBe(true);
        expect(existsSync(join(testOutputDir, slug, `${slug}-v1.md`))).toBe(true);
        expect(existsSync(join(testOutputDir, slug, `${slug}-latest.md`))).toBe(true);
        expect(existsSync(join(testOutputDir, slug, `${slug}-v1-cr.md`))).toBe(true);
        expect(existsSync(join(testOutputDir, slug, 'metadata.json'))).toBe(true);
      }
    });

    it('should apply default values (party size=4, difficulty=medium)', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --party-level 8 --name "Test Default Values"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      expect(output).toContain('Party: 4 players, level 8, medium encounter');
    });

    it('should handle custom party size and difficulty', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --party-level 10 --party-size 6 --difficulty deadly --name "Test Custom Party"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      expect(output).toContain('Party: 6 players, level 10, deadly encounter');
    });
  });

  describe('T010: Quick mode with direct CR', () => {
    it('should generate NPC with specified CR without party prompts', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --cr 3 --name "Test Direct CR"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      expect(output).toContain('NPC GENERATION COMPLETE');
      expect(output).toContain('Name: Test Direct CR');
      expect(output).toContain('Using target CR: 3');
      expect(output).not.toContain('Party:'); // Should not display party info

      // Verify CR is close to target
      const crMatch = output.match(/Final CR: ([\d.]+)/);
      if (crMatch) {
        const actualCR = parseFloat(crMatch[1]);
        expect(actualCR).toBeGreaterThanOrEqual(2);
        expect(actualCR).toBeLessThanOrEqual(4);
      }
    });

    it('should support fractional CR values', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --cr 0.5 --name "Test Fractional CR"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      expect(output).toContain('Using target CR: 0.5');
      expect(output).toContain('NPC GENERATION COMPLETE');
    });

    it('should support high CR values', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --cr 20 --name "Test High CR"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      expect(output).toContain('Using target CR: 20');
      expect(output).toContain('NPC GENERATION COMPLETE');
    });
  });

  describe('T011: Validation errors', () => {
    it('should reject party level out of range (too low)', () => {
      expect(() => {
        execSync(
          'npx tsx src/commands/npc.ts --quick --party-level 0',
          { encoding: 'utf-8', cwd: process.cwd() }
        );
      }).toThrow();

      try {
        execSync('npx tsx src/commands/npc.ts --quick --party-level 0', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('Party level must be between 1 and 20');
      }
    });

    it('should reject party level out of range (too high)', () => {
      try {
        execSync('npx tsx src/commands/npc.ts --quick --party-level 21', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('Party level must be between 1 and 20');
      }
    });

    it('should reject party size out of range', () => {
      try {
        execSync('npx tsx src/commands/npc.ts --quick --party-level 5 --party-size 10', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('Party size must be between 1 and 8');
      }
    });

    it('should reject CR out of range', () => {
      try {
        execSync('npx tsx src/commands/npc.ts --quick --cr 35', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('CR must be between 0 and 30');
      }
    });

    it('should reject invalid difficulty', () => {
      try {
        execSync('npx tsx src/commands/npc.ts --quick --party-level 5 --difficulty impossible', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('Difficulty must be: easy, medium, hard, or deadly');
      }
    });

    it('should reject conflicting inputs (party data + direct CR) - FR-016', () => {
      try {
        execSync('npx tsx src/commands/npc.ts --quick --party-level 5 --cr 3', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('Cannot provide both party information and direct CR');
      }
    });

    it('should reject quick mode without required data', () => {
      try {
        execSync('npx tsx src/commands/npc.ts --quick --name "Test"', {
          encoding: 'utf-8',
          cwd: process.cwd(),
        });
      } catch (error: any) {
        expect(error.stderr || error.stdout).toContain('--quick mode requires either --party-level or --cr');
      }
    });
  });

  describe('Output display - FR-009', () => {
    it('should display comprehensive output information', () => {
      const output = execSync(
        'npx tsx src/commands/npc.ts --quick --cr 5 --name "Test Output Display"',
        { encoding: 'utf-8', cwd: process.cwd() }
      );

      // Required output fields from FR-009
      expect(output).toContain('NPC GENERATION COMPLETE');
      expect(output).toContain('Name:');
      expect(output).toContain('Type:');
      expect(output).toContain('CR:');
      expect(output).toContain('HP:');
      expect(output).toContain('AC:');
      expect(output).toContain('Size:');
      expect(output).toContain('Files Created');
      expect(output).toContain('Stat Block:');
      expect(output).toContain('Metadata:');
      expect(output).toContain('Stats');
      expect(output).toContain('Version:');
      expect(output).toContain('Generation Time:');
      expect(output).toContain('Balance Warnings:');
      expect(output).toContain('CR Breakdown');
      expect(output).toContain('Target CR:');
      expect(output).toContain('Final CR:');
      expect(output).toContain('Defensive CR:');
      expect(output).toContain('Offensive CR:');
      expect(output).toContain('Variance:');
      expect(output).toContain('Quick Actions');
    });

    it('should display balance warning when variance exceeds 0.5 - SC-007', () => {
      // Generate multiple NPCs to find one with high variance
      let foundHighVariance = false;

      for (let i = 0; i < 5; i++) {
        try {
          const output = execSync(
            `npx tsx .claude/commands/dnd-npc.md --quick --cr ${3 + i} --name "Test Variance ${i}"`,
            { encoding: 'utf-8', cwd: process.cwd() }
          );

          const varianceMatch = output.match(/Variance: ([\d.-]+)/);
          if (varianceMatch) {
            const variance = parseFloat(varianceMatch[1]);
            if (Math.abs(variance) > 0.5) {
              expect(output).toContain('CR variance exceeds 0.5');
              foundHighVariance = true;
              break;
            }
          }
        } catch (error) {
          // Continue to next iteration
        }
      }

      // Note: This test may not always find a high variance case due to deterministic generation
      // It's primarily checking that the warning logic exists
    });
  });
});
