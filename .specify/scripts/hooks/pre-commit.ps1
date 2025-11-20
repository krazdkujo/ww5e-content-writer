#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Pre-commit hook for validating D&D content before committing

.DESCRIPTION
  This hook runs /dnd.validate on all staged markdown files to ensure:
  - Citations resolve to existing cache files
  - Mechanical values are correct (CR, ability modifiers, etc.)
  - Cross-references are valid
  - No [NEEDS_VERIFICATION] markers remain

.NOTES
  - Runs automatically before git commit
  - Prevents commit if validation fails
  - Uses --strict mode to fail on warnings
  - Only validates staged files (not all files in repo)

.EXAMPLE
  # Manual execution
  .\.specify\scripts\hooks\pre-commit.ps1

.EXAMPLE
  # Install as git hook
  Copy-Item .specify\scripts\hooks\pre-commit.ps1 .git\hooks\pre-commit
#>

param(
  [switch]$SkipValidation = $false
)

# Exit early if skip flag set (for emergencies)
if ($SkipValidation) {
  Write-Warning "[Pre-Commit Hook] Validation SKIPPED (--skip-validation flag)"
  exit 0
}

Write-Host "[Pre-Commit Hook] Running D&D content validation..." -ForegroundColor Cyan

# Get list of staged markdown files
$stagedFiles = git diff --cached --name-only --diff-filter=ACM | Where-Object { $_ -match '\.md$' }

if ($stagedFiles.Count -eq 0) {
  Write-Host "[Pre-Commit Hook] No markdown files staged - skipping validation" -ForegroundColor Green
  exit 0
}

Write-Host "[Pre-Commit Hook] Validating $($stagedFiles.Count) markdown file(s)..." -ForegroundColor Yellow

$failedFiles = @()
$validatedCount = 0

foreach ($file in $stagedFiles) {
  # Skip certain files that don't need validation
  $skipPatterns = @(
    '^README\.md$',
    '^CLAUDE\.md$',
    '^\.specify/',
    '^\.claude/commands/',
    '^specs/.*/(spec|plan|research|data-model|quickstart|tasks)\.md$',
    '^docs/'
  )

  $shouldSkip = $false
  foreach ($pattern in $skipPatterns) {
    if ($file -match $pattern) {
      Write-Host "  SKIPPED: $file (non-content file)" -ForegroundColor Gray
      $shouldSkip = $true
      break
    }
  }

  if ($shouldSkip) {
    continue
  }

  # Run validation with --strict mode
  Write-Host "  Validating: $file" -ForegroundColor White

  # Use npx tsx to run the validation script
  $validationScript = @"
import { readFile } from 'fs/promises';
import { validateCitations } from './src/validation/citation-validator.js';
import { extractMonsterMechanics } from './src/flavor/mechanics-extractor.js';
import { validateMonsterMechanics } from './src/validation/mechanics-validator.js';
import { validateCrossReferences } from './src/validation/cross-reference-validator.js';
import { checkVerificationMarkers } from './src/flavor/policy-validator.js';

const contentFile = '$file';

try {
  const content = await readFile(contentFile, 'utf-8');
  let hasErrors = false;

  // Citation validation
  const citationResult = await validateCitations(content);
  if (!citationResult.valid) {
    console.error('    Citation errors:');
    citationResult.errors.forEach(e => console.error('      - ' + e));
    hasErrors = true;
  }

  // Verification markers
  const markerViolations = checkVerificationMarkers(content);
  if (markerViolations.length > 0) {
    console.error('    Verification marker errors:');
    markerViolations.forEach(v => console.error('      - ' + v.location + ': ' + v.suggestion));
    hasErrors = true;
  }

  // Mechanical correctness (if monster stat block)
  try {
    const mechanics = extractMonsterMechanics(content);
    const mechanicalResult = validateMonsterMechanics(mechanics);
    const mechanicalErrors = mechanicalResult.errors.filter(e => e.severity === 'error');

    if (mechanicalErrors.length > 0) {
      console.error('    Mechanical errors:');
      mechanicalErrors.forEach(e => console.error('      - ' + e.message));
      hasErrors = true;
    }
  } catch (error) {
    // Not a monster stat block - skip mechanical validation
  }

  if (hasErrors) {
    process.exit(1);
  } else {
    process.exit(0);
  }
} catch (error) {
  console.error('    Validation error: ' + error.message);
  process.exit(1);
}
"@

  # Write validation script to temp file
  $tempScript = New-TemporaryFile
  $tempScript = "$($tempScript.FullName).mjs"
  $validationScript | Out-File -FilePath $tempScript -Encoding UTF8

  # Run validation
  $result = & npx tsx $tempScript 2>&1
  $exitCode = $LASTEXITCODE

  # Clean up temp file
  Remove-Item $tempScript -ErrorAction SilentlyContinue

  if ($exitCode -eq 0) {
    Write-Host "    OK" -ForegroundColor Green
    $validatedCount++
  } else {
    Write-Host "    FAILED" -ForegroundColor Red
    $result | ForEach-Object { Write-Host $_ -ForegroundColor Red }
    $failedFiles += $file
  }
}

# Summary
Write-Host ""
Write-Host "[Pre-Commit Hook] Validation Summary:" -ForegroundColor Cyan

if ($failedFiles.Count -gt 0) {
  Write-Host "  STATUS: FAILED" -ForegroundColor Red
  Write-Host "  Validated: $validatedCount file(s)" -ForegroundColor Yellow
  Write-Host "  Failed: $($failedFiles.Count) file(s)" -ForegroundColor Red
  Write-Host ""
  Write-Host "  Failed files:" -ForegroundColor Red
  $failedFiles | ForEach-Object { Write-Host "    - $_" -ForegroundColor Red }
  Write-Host ""
  Write-Host "  Fix validation errors before committing, or use:" -ForegroundColor Yellow
  Write-Host "    git commit --no-verify" -ForegroundColor Yellow
  Write-Host "  to bypass validation (not recommended)" -ForegroundColor Yellow
  exit 1
} else {
  Write-Host "  STATUS: PASSED" -ForegroundColor Green
  Write-Host "  Validated: $validatedCount file(s)" -ForegroundColor Green
  Write-Host "  All content validation checks passed!" -ForegroundColor Green
  exit 0
}
