/**
 * Session Generator Command
 * CLI entry point for /dnd-session slash command
 * Generates D&D 5E session outlines from natural language prompts
 */

import { createInterface } from 'readline/promises';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { generateSessionOutline, formatSessionOutput } from '../services/sessionGenerator.js';
import { writeSessionFolder } from '../services/sessionOutputWriter.js';
import { DEFAULT_SESSION_PARAMETERS, type FocusType, type SessionParameters } from '../models/SessionParameters.js';

// ============================================================================
// Constants
// ============================================================================

const COMMAND_PREFIX = '[Session Generator]';

// Exit codes per CLI contract
const EXIT_SUCCESS = 0;
const EXIT_VALIDATION_ERROR = 1;
const EXIT_FILESYSTEM_ERROR = 2;
const EXIT_WARNING = 3;
const EXIT_UNEXPECTED = 99;

// ============================================================================
// Argument Parsing
// ============================================================================

const args = process.argv.slice(2);

function getArg(flag: string): string | null {
  const index = args.indexOf(flag);
  return index !== -1 && args[index + 1] ? args[index + 1] : null;
}

function hasFlag(flag: string): boolean {
  return args.includes(flag);
}

// Extract positional argument (the prompt)
function getPromptArg(): string | null {
  // Find first argument that doesn't start with --
  for (const arg of args) {
    if (!arg.startsWith('--') && !arg.startsWith('-')) {
      return arg;
    }
  }
  return null;
}

// ============================================================================
// T037-T040: Validation Functions
// ============================================================================

function validatePrompt(prompt: string | null): string {
  if (!prompt || prompt.trim().length < 5) {
    console.error(`${COMMAND_PREFIX} ERROR: Session theme prompt is required (minimum 5 characters)`);
    process.exit(EXIT_VALIDATION_ERROR);
  }
  return prompt.trim();
}

function validatePartySize(value: string): number {
  const num = parseInt(value, 10);
  if (isNaN(num) || num < 1 || num > 8) {
    console.error(`${COMMAND_PREFIX} ERROR: Party size must be between 1 and 8`);
    process.exit(EXIT_VALIDATION_ERROR);
  }
  return num;
}

function validatePartyLevel(value: string): number {
  const num = parseInt(value, 10);
  if (isNaN(num) || num < 1 || num > 20) {
    console.error(`${COMMAND_PREFIX} ERROR: Party level must be between 1 and 20`);
    process.exit(EXIT_VALIDATION_ERROR);
  }
  return num;
}

function validateDuration(value: string): number {
  const num = parseFloat(value);
  if (isNaN(num) || num < 1 || num > 8) {
    console.error(`${COMMAND_PREFIX} ERROR: Duration must be between 1 and 8 hours`);
    process.exit(EXIT_VALIDATION_ERROR);
  }
  return num;
}

function validateFocus(value: string): FocusType {
  const normalized = value.toLowerCase();
  if (!['combat', 'roleplay', 'exploration', 'balanced'].includes(normalized)) {
    console.error(`${COMMAND_PREFIX} ERROR: Focus must be: combat, roleplay, exploration, or balanced`);
    process.exit(EXIT_VALIDATION_ERROR);
  }
  return normalized as FocusType;
}

/**
 * T009: Validate output parameter for custom folder names
 * Now accepts folder names instead of file paths with .md extension
 */
function validateOutputFolderName(value: string): string {
  // Sanitize: remove special characters that could cause filesystem issues
  const sanitized = value
    .replace(/[<>:"/\\|?*]/g, '')  // Remove invalid filename chars
    .trim();

  if (!sanitized) {
    console.error(`${COMMAND_PREFIX} ERROR: Output folder name cannot be empty after sanitization`);
    process.exit(EXIT_VALIDATION_ERROR);
  }

  if (sanitized.length > 50) {
    console.warn(`${COMMAND_PREFIX} WARNING: Output folder name will be truncated to 50 characters`);
  }

  return sanitized;
}

// ============================================================================
// T055-T061: Interactive Prompts
// ============================================================================

async function promptUser(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

async function interactiveMode(): Promise<SessionParameters> {
  console.log(`${COMMAND_PREFIX} Interactive mode - answering a few questions.\n`);

  // Prompt for session theme
  const prompt = await promptUser('What is the session theme/goal?\n> ');
  if (!prompt || prompt.length < 5) {
    console.error(`${COMMAND_PREFIX} ERROR: Session theme is required (minimum 5 characters)`);
    process.exit(EXIT_VALIDATION_ERROR);
  }

  // Party size
  const partySizeInput = await promptUser(`\nHow many players in the party? (default: ${DEFAULT_SESSION_PARAMETERS.partySize}) [1-8]:\n> `);
  const partySize = partySizeInput ? validatePartySize(partySizeInput) : DEFAULT_SESSION_PARAMETERS.partySize;

  // Party level
  const partyLevelInput = await promptUser(`\nWhat is the average party level? (default: ${DEFAULT_SESSION_PARAMETERS.partyLevel}) [1-20]:\n> `);
  const partyLevel = partyLevelInput ? validatePartyLevel(partyLevelInput) : DEFAULT_SESSION_PARAMETERS.partyLevel;

  // Duration
  const durationInput = await promptUser(`\nHow long is the session? (default: ${DEFAULT_SESSION_PARAMETERS.duration} hours) [1-8]:\n> `);
  const duration = durationInput ? validateDuration(durationInput) : DEFAULT_SESSION_PARAMETERS.duration;

  // Focus
  const focusInput = await promptUser(`\nSession focus? (default: ${DEFAULT_SESSION_PARAMETERS.focus}) [combat/roleplay/exploration/balanced]:\n> `);
  const focus = focusInput ? validateFocus(focusInput) : DEFAULT_SESSION_PARAMETERS.focus;

  // Output folder name (T009: updated for folder output)
  const outputInput = await promptUser('\nCustom folder name? (leave blank for auto-generated):\n> ');
  const outputPath = outputInput ? validateOutputFolderName(outputInput) : null;

  return {
    prompt,
    partySize,
    partyLevel,
    duration,
    focus,
    outputPath,
  };
}

// ============================================================================
// T052-T053: File Output
// ============================================================================

function writeSessionToFile(content: string, outputPath: string): void {
  try {
    // Ensure sessions directory exists
    const sessionsDir = join(process.cwd(), 'sessions');
    if (!existsSync(sessionsDir)) {
      mkdirSync(sessionsDir, { recursive: true });
    }

    writeFileSync(outputPath, content, 'utf-8');
    console.log(`${COMMAND_PREFIX} Session saved to: ${outputPath}`);
  } catch (error: any) {
    console.error(`${COMMAND_PREFIX} ERROR: Cannot write to output path: ${error.message}`);
    process.exit(EXIT_FILESYSTEM_ERROR);
  }
}

// ============================================================================
// Main Execution
// ============================================================================

async function main(): Promise<void> {
  const startTime = Date.now();

  console.log(`${COMMAND_PREFIX} Starting session generation...\n`);

  let params: SessionParameters;

  // Check for quick mode or interactive mode
  const isQuick = hasFlag('--quick') || hasFlag('-q');
  const promptArg = getPromptArg();

  if (!isQuick && !promptArg) {
    // Interactive mode
    params = await interactiveMode();
  } else {
    // Command-line mode
    const prompt = validatePrompt(promptArg);

    // Parse optional arguments
    const partySizeArg = getArg('--party-size') || getArg('-p');
    const partyLevelArg = getArg('--party-level') || getArg('-l');
    const durationArg = getArg('--duration') || getArg('-d');
    const focusArg = getArg('--focus') || getArg('-f');
    const outputArg = getArg('--output') || getArg('-o');

    params = {
      prompt,
      partySize: partySizeArg ? validatePartySize(partySizeArg) : DEFAULT_SESSION_PARAMETERS.partySize,
      partyLevel: partyLevelArg ? validatePartyLevel(partyLevelArg) : DEFAULT_SESSION_PARAMETERS.partyLevel,
      duration: durationArg ? validateDuration(durationArg) : DEFAULT_SESSION_PARAMETERS.duration,
      focus: focusArg ? validateFocus(focusArg) : DEFAULT_SESSION_PARAMETERS.focus,
      outputPath: outputArg ? validateOutputFolderName(outputArg) : null,
    };
  }

  // Display parameters
  console.log(`${COMMAND_PREFIX} Parameters:`);
  console.log(`  - Prompt: "${params.prompt}"`);
  console.log(`  - Party: ${params.partySize} players, level ${params.partyLevel}`);
  console.log(`  - Duration: ${params.duration} hours`);
  console.log(`  - Focus: ${params.focus}`);
  if (params.outputPath) {
    console.log(`  - Output: ${params.outputPath}`);
  }
  console.log('');

  console.log(`${COMMAND_PREFIX} Generating session outline...\n`);

  try {
    // Generate session
    const outline = generateSessionOutline(params);

    // Validate timing (T066)
    const targetMinutes = params.duration * 60;
    const variance = Math.abs(outline.totalDurationMinutes - targetMinutes) / targetMinutes;
    let hasWarnings = false;

    if (variance > 0.15) {
      console.warn(`${COMMAND_PREFIX} WARNING: Session timing (${outline.totalDurationMinutes}min) differs from target (${targetMinutes}min) by ${Math.round(variance * 100)}%`);
      hasWarnings = true;
    }

    // Validate encounter diversity (T067)
    const encounterTypes = Object.values(outline.encounterTypeCounts).filter(c => c > 0).length;
    if (params.duration >= 3 && encounterTypes < 2) {
      console.warn(`${COMMAND_PREFIX} WARNING: Low encounter diversity (${encounterTypes} types) for ${params.duration}h session`);
      hasWarnings = true;
    }

    // T010: Determine output mode based on --quick flag
    // Quick mode without --output: terminal only
    // All other cases: folder output
    const useFolderOutput = !isQuick || params.outputPath !== null;

    if (useFolderOutput) {
      // T011: Folder output mode - write to session folder
      console.log(`${COMMAND_PREFIX} Writing session folder...`);

      try {
        // T012: Show folder creation progress
        const folder = await writeSessionFolder(outline, params.outputPath || undefined);

        console.log(`${COMMAND_PREFIX} Created: ${folder.folderPath}/`);
        console.log(`  - README.md`);
        console.log(`  - session.md`);
        console.log(`  - dm-notes.md`);

        // T022: Show resolved enemies with source
        if (folder.hasEnemiesFolder) {
          console.log(`  - enemies/ (${folder.enemyStatBlockPaths.length} stat blocks)`);
          for (const enemy of folder.enemyStatBlockPaths) {
            const sourceLabel = enemy.source === 'cache' ? '[cache]' : '[generated]';
            console.log(`    - ${enemy.name} (CR ${enemy.cr}) ${sourceLabel}`);
          }
        }

        // Final timing
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`\n${COMMAND_PREFIX} Done! (${elapsed}s)`);
        console.log('============================================================');
        console.log(`Session folder: ${folder.folderPath}/`);
        console.log(`  - Index: ./README.md`);
        console.log(`  - Session: ./session.md`);
        console.log(`  - DM Notes: ./dm-notes.md`);
        if (folder.hasEnemiesFolder) {
          console.log(`  - Enemies: ${folder.enemyStatBlockPaths.length} stat blocks`);
        }
        console.log('============================================================');

      } catch (error: any) {
        // T013: Handle filesystem errors
        console.error(`${COMMAND_PREFIX} ERROR: Cannot write session folder: ${error.message}`);
        process.exit(EXIT_FILESYSTEM_ERROR);
      }
    } else {
      // Terminal output mode (existing behavior for --quick without --output)
      const output = formatSessionOutput(outline);
      console.log('============================================================');
      console.log(output);
      console.log('============================================================');

      // Final timing
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`\n${COMMAND_PREFIX} Done! (${elapsed}s)`);
      console.log('============================================================');
    }

    process.exit(hasWarnings ? EXIT_WARNING : EXIT_SUCCESS);

  } catch (error: any) {
    console.error(`${COMMAND_PREFIX} UNEXPECTED ERROR: ${error.message}`);
    console.error(error.stack);
    process.exit(EXIT_UNEXPECTED);
  }
}

// Run
main().catch((error) => {
  console.error(`${COMMAND_PREFIX} UNEXPECTED ERROR: ${error.message}`);
  process.exit(EXIT_UNEXPECTED);
});
