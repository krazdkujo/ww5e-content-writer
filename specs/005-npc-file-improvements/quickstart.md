# Quickstart: Enhanced NPC File Naming and CR Documentation

**Feature**: 005-npc-file-improvements
**Date**: 2025-11-20

## Overview

This quickstart guide helps developers understand and implement the enhanced NPC file naming system and automatic CR documentation generation.

## What Changed?

### File Naming
- **Old**: `v1.md`, `v2.md`, `latest.md`
- **New**: `swamp-goblin-shaman-v1.md`, `swamp-goblin-shaman-v2.md`, `swamp-goblin-shaman-latest.md`
- **Why**: Self-documenting filenames, easier search, better IDE navigation

### CR Documentation (NEW)
- **Files**: `{slug}-v{number}-cr.md` (e.g., `swamp-goblin-shaman-v1-cr.md`)
- **Content**: Structured markdown explaining CR calculation, reference creatures, ability contributions
- **Why**: Transparency into CR decisions, ability to validate balance, learning tool for DMs

## Quick Example

### Before (Legacy)
```
sources/enemies/swamp-goblin-shaman/
├── v1.md
├── v2.md
├── latest.md
└── metadata.json
```

### After (Enhanced)
```
sources/enemies/swamp-goblin-shaman/
├── swamp-goblin-shaman-v1.md
├── swamp-goblin-shaman-v1-cr.md        ← NEW
├── swamp-goblin-shaman-v2.md
├── swamp-goblin-shaman-v2-cr.md        ← NEW
├── swamp-goblin-shaman-latest.md       ← RENAMED
└── metadata.json                       ← EXTENDED
```

## Developer Tasks

### Task 1: Update `versionHistory.ts`

**File**: `src/services/versionHistory.ts`

**Change Path Functions**:
```typescript
// OLD
function getVersionPath(slug: string, version: number): string {
  return path.join(getEnemyDir(slug), `v${version}.md`);
}

function getLatestPath(slug: string): string {
  return path.join(getEnemyDir(slug), 'latest.md');
}

// NEW
function getVersionPath(slug: string, version: number): string {
  return path.join(getEnemyDir(slug), `${slug}-v${version}.md`);
}

function getLatestPath(slug: string): string {
  return path.join(getEnemyDir(slug), `${slug}-latest.md`);
}

// ADD
function getCRDocumentationPath(slug: string, version: number): string {
  return path.join(getEnemyDir(slug), `${slug}-v${version}-cr.md`);
}
```

**Add Migration Logic**:
```typescript
async function handleLegacyLatestFile(slug: string): Promise<void> {
  const oldLatestPath = path.join(getEnemyDir(slug), 'latest.md');
  const newLatestPath = getLatestPath(slug);

  if (fs.existsSync(oldLatestPath) && !fs.existsSync(newLatestPath)) {
    // Create new latest link
    const latestVersion = await getLatestVersion(slug);
    const latestVersionPath = getVersionPath(slug, latestVersion);
    await createSymlinkOrCopy(latestVersionPath, newLatestPath);

    // Mark old file as deprecated
    const metadata = await loadMetadata(slug);
    if (metadata) {
      metadata.migrationStatus = 'in-progress';
      metadata.deprecatedFiles = ['latest.md'];
      await saveMetadata(slug, metadata);
    }

    console.log(`[Migration] Created ${newLatestPath}, marked latest.md for removal`);
  }
}
```

### Task 2: Create `CRDocumentation` Model

**File**: `src/models/CRDocumentation.ts` (NEW)

```typescript
export interface CRDocumentation {
  npcName: string;
  slug: string;
  version: number;
  assignedCR: number;
  calculationMethod: 'party-based' | 'direct-cr';
  inputParameters: PartyParameters | DirectCRParameters;
  referenceCreatures?: ReferenceCreature[];
  abilityBreakdown: AbilityContribution[];
  defensiveCR?: number;
  offensiveCR?: number;
  crVariance?: number;
  generatedAt: string;
}

export interface PartyParameters {
  partySize: number;
  partyLevel: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'deadly';
  calculatedCR: number;
}

export interface DirectCRParameters {
  specifiedCR: number;
}

export interface ReferenceCreature {
  name: string;
  source: string;
  page?: number;
  cr: number;
  type?: string;
  role?: 'offensive' | 'defensive' | 'balanced';
}

export interface AbilityContribution {
  abilityName: string;
  crImpact: number;
  category: 'offensive' | 'defensive' | 'utility';
  isCustom: boolean;
  customDetails: CustomAbilityDetails | null;
}

export interface CustomAbilityDetails {
  sourceAbility: string;
  sourceBook: string;
  sourcePage?: number;
  modifications: string[];
  modificationExamples?: string[];
}
```

### Task 3: Create CR Documentation Service

**File**: `src/services/crDocumentation.ts` (NEW)

```typescript
import type { CRDocumentation } from '../models/CRDocumentation.js';
import { formatCRDocumentation } from '../utils/markdownFormatter.js';
import { getCRDocumentationPath } from './versionHistory.js';
import * as fs from 'fs';

export async function generateCRDocumentation(
  crDoc: CRDocumentation
): Promise<string> {
  const filePath = getCRDocumentationPath(crDoc.slug, crDoc.version);
  const markdown = formatCRDocumentation(crDoc);

  fs.writeFileSync(filePath, markdown, 'utf-8');
  console.log(`[CR Documentation] ✓ CR documentation created: ${filePath}`);

  return filePath;
}

export async function loadCRDocumentation(
  slug: string,
  version: number
): Promise<string | null> {
  const filePath = getCRDocumentationPath(slug, version);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  return fs.readFileSync(filePath, 'utf-8');
}
```

### Task 4: Add CR Documentation Formatter

**File**: `src/utils/markdownFormatter.ts` (EXTEND)

```typescript
export function formatCRDocumentation(crDoc: CRDocumentation): string {
  const sections = [
    formatCRHeader(crDoc),
    formatCRSummary(crDoc),
    formatInputParameters(crDoc),
    formatReferenceCreatures(crDoc),
    formatAbilityBreakdown(crDoc),
    formatCRCalculationDetails(crDoc),
    formatGenerationMetadata(crDoc),
  ];

  return sections.join('\n\n---\n\n');
}

function formatCRHeader(crDoc: CRDocumentation): string {
  return `# Challenge Rating Documentation: ${crDoc.npcName} (CR ${crDoc.assignedCR})

**Version**: v${crDoc.version}
**Generated**: ${crDoc.generatedAt}
**Calculation Method**: ${crDoc.calculationMethod === 'party-based' ? 'Party-Based' : 'Direct Specification'}`;
}

function formatCRSummary(crDoc: CRDocumentation): string {
  let summary = `## Summary

**Assigned CR**: ${crDoc.assignedCR}`;

  if (crDoc.defensiveCR !== undefined && crDoc.offensiveCR !== undefined) {
    summary += `
**Defensive CR**: ${crDoc.defensiveCR.toFixed(1)} (HP-based with AC adjustment)
**Offensive CR**: ${crDoc.offensiveCR.toFixed(1)} (DPR-based with attack bonus adjustment)`;
  }

  if (crDoc.crVariance !== undefined) {
    summary += `
**CR Variance**: ${crDoc.crVariance.toFixed(1)}`;

    if (crDoc.crVariance > 0.5) {
      summary += `

⚠️ **Warning**: CR variance exceeds 0.5, indicating potential balance concerns`;
    }
  }

  return summary;
}

// ... (additional formatting functions for each section)
```

### Task 5: Update NPC Command

**File**: `src/commands/npc.ts` (MODIFY)

```typescript
import { generateCRDocumentation } from '../services/crDocumentation.js';

// After NPC generation completes:
try {
  // Build CR documentation data
  const crDoc: CRDocumentation = {
    npcName: result.enemy.name,
    slug: result.slug,
    version: result.version,
    assignedCR: result.enemy.cr,
    calculationMethod: targetCR ? 'direct-cr' : 'party-based',
    inputParameters: targetCR
      ? { specifiedCR: targetCR }
      : {
          partySize: partySize!,
          partyLevel: partyLevel!,
          difficulty: difficulty!,
          calculatedCR: result.enemy.cr
        },
    abilityBreakdown: extractAbilityBreakdown(result.enemy),
    generatedAt: new Date().toISOString(),
  };

  // Generate CR documentation
  const crDocPath = await generateCRDocumentation(crDoc);

  console.log(`\nFiles created:`);
  console.log(`  NPC Stat Block: ${result.filePath}`);
  console.log(`  CR Documentation: ${crDocPath}`);
  console.log(`  Latest Link: ${getLatestPath(result.slug)}`);

} catch (error) {
  console.warn(`[CR Documentation] ⚠️ Failed to generate CR documentation:`, error);
  // Non-blocking - NPC still created successfully
}
```

## Testing Checklist

- [ ] Generate new NPC - verify `{slug}-v1.md` and `{slug}-v1-cr.md` created
- [ ] Regenerate NPC - verify `{slug}-v2.md` and `{slug}-v2-cr.md` created
- [ ] Verify `{slug}-latest.md` points to highest version
- [ ] Test party-based CR - verify input parameters in CR doc
- [ ] Test direct CR - verify specified CR in CR doc
- [ ] Test custom abilities - verify source details in CR doc
- [ ] Test migration - regenerate NPC with old `v1.md` naming
- [ ] Verify deprecated `latest.md` marked in metadata.json
- [ ] Run integration tests - all should pass
- [ ] Manual review: Check CR doc markdown structure

## Common Pitfalls

### 1. Forgetting to Update Both Files
**Problem**: Updated `getVersionPath()` but forgot `getLatestPath()`
**Solution**: Update all path functions together, add tests for all paths

### 2. CR Documentation Generation Blocks NPC Creation
**Problem**: CR doc generation error fails entire command
**Solution**: Wrap in try-catch, make non-blocking (exit code 3 for partial success)

### 3. Migration Status Not Updated
**Problem**: Old `latest.md` never marked as deprecated
**Solution**: Always call `handleLegacyLatestFile()` before creating new version

### 4. Slug Too Long
**Problem**: Combined filename `{slug}-v{number}-cr.md` exceeds 255 chars
**Solution**: Truncate slug to 200 chars max during slugify(), add validation

## Next Steps

1. Implement path function changes (Task 1)
2. Create CR documentation model (Task 2)
3. Implement CR documentation service (Task 3)
4. Add markdown formatter (Task 4)
5. Update NPC command integration (Task 5)
6. Write unit tests for each component
7. Write integration test for full workflow
8. Test migration scenario manually
9. Review CR documentation output quality
10. Merge and deploy

## Support

- Spec: `specs/005-npc-file-improvements/spec.md`
- Data Model: `specs/005-npc-file-improvements/data-model.md`
- Contract: `specs/005-npc-file-improvements/contracts/npc-command-interface.md`
- Research: `specs/005-npc-file-improvements/research.md`
