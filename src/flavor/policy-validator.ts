/**
 * Content Policy Validator
 *
 * Validates generated flavor text against setting document's forbidden elements.
 * Ensures content complies with campaign rating and content guidelines.
 */

import type { SettingDocument } from './setting-parser.js';

/**
 * Policy validation result
 */
export interface PolicyValidationResult {
  compliant: boolean;
  violations: PolicyViolation[];
}

/**
 * Content policy violation
 */
export interface PolicyViolation {
  forbiddenElement: string;
  violationType: string;
  location: string;
  excerpt: string;
  suggestion: string;
}

/**
 * Validate flavor content against setting's policy
 */
export async function validateContentPolicy(
  flavoredContent: string,
  setting: SettingDocument
): Promise<PolicyValidationResult> {
  const violations: PolicyViolation[] = [];

  // Check for forbidden elements
  for (const forbiddenElement of setting.forbiddenElements) {
    const elementViolations = detectViolations(flavoredContent, forbiddenElement, setting);
    violations.push(...elementViolations);
  }

  // Check audience appropriateness
  const audienceViolations = validateAudienceRating(flavoredContent, setting.targetAudience);
  violations.push(...audienceViolations);

  return {
    compliant: violations.length === 0,
    violations
  };
}

/**
 * Detect violations of specific forbidden element
 */
function detectViolations(
  content: string,
  forbiddenElement: string,
  setting: SettingDocument
): PolicyViolation[] {
  const violations: PolicyViolation[] = [];
  const element = forbiddenElement.toLowerCase();

  // Pattern-based detection for common forbidden elements
  if (element.includes('graphic violence') || element.includes('excessive gore')) {
    const gorePatterns = [
      /\b(blood[- ]?soak|gore|entrails|disembowel|eviscerat|mutilat)/gi,
      /\b(torn flesh|ripped apart|shredded|mangled)/gi,
      /\b(organs|intestines|innards)/gi
    ];

    for (const pattern of gorePatterns) {
      const matches = [...content.matchAll(pattern)];
      for (const match of matches) {
        const excerpt = extractExcerpt(content, match.index!);
        violations.push({
          forbiddenElement,
          violationType: 'Graphic Violence',
          location: `Near position ${match.index}`,
          excerpt,
          suggestion: 'Use less graphic descriptions or remove explicit violence references'
        });
      }
    }
  }

  if (element.includes('sexual content') || element.includes('sexual violence')) {
    const sexualPatterns = [
      /\b(sexual|erotic|intimate|seductive)\b/gi
    ];

    for (const pattern of sexualPatterns) {
      const matches = [...content.matchAll(pattern)];
      for (const match of matches) {
        const excerpt = extractExcerpt(content, match.index!);
        violations.push({
          forbiddenElement,
          violationType: 'Sexual Content',
          location: `Near position ${match.index}`,
          excerpt,
          suggestion: 'Remove sexual content per setting policy'
        });
      }
    }
  }

  if (element.includes('campy humor') || element.includes('humor')) {
    // For settings that forbid humor, check for comedic elements
    const humorPatterns = [
      /\b(hilarious|funny|comical|ridiculous|absurd)\b/gi,
      /\bprobably\b/gi, // Often indicates humor
      /\b(low-battery indicator|swoosh|dramatically)\b/gi
    ];

    for (const pattern of humorPatterns) {
      const matches = [...content.matchAll(pattern)];
      for (const match of matches) {
        const excerpt = extractExcerpt(content, match.index!);
        violations.push({
          forbiddenElement,
          violationType: 'Inappropriate Humor',
          location: `Near position ${match.index}`,
          excerpt,
          suggestion: 'Use serious tone consistent with setting'
        });
      }
    }
  }

  if (element.includes('excessive torture') || element.includes('torture')) {
    const torturePatterns = [
      /\b(torture|torment|agoniz|prolong.*pain)/gi
    ];

    for (const pattern of torturePatterns) {
      const matches = [...content.matchAll(pattern)];
      for (const match of matches) {
        const excerpt = extractExcerpt(content, match.index!);
        violations.push({
          forbiddenElement,
          violationType: 'Torture Description',
          location: `Near position ${match.index}`,
          excerpt,
          suggestion: 'Remove or reduce torture descriptions'
        });
      }
    }
  }

  return violations;
}

/**
 * Validate content meets audience rating
 */
function validateAudienceRating(content: string, targetAudience: string): PolicyViolation[] {
  const violations: PolicyViolation[] = [];
  const rating = targetAudience.toLowerCase();

  // Family-friendly (G/PG) rating checks
  if (rating.includes('family') || rating.includes('pg') && !rating.includes('pg-13')) {
    const maturePatterns = [
      /\b(blood|death|kill|murder|corpse|grave|undead)/gi
    ];

    for (const pattern of maturePatterns) {
      const matches = [...content.matchAll(pattern)];
      if (matches.length > 3) { // Allow some mentions, but not excessive
        violations.push({
          forbiddenElement: 'Family-Friendly Rating',
          violationType: 'Excessive Mature Themes',
          location: 'Throughout content',
          excerpt: `${matches.length} instances of mature content found`,
          suggestion: 'Reduce references to death/violence for family-friendly rating'
        });
        break;
      }
    }
  }

  // PG-13 rating checks
  if (rating.includes('pg-13')) {
    // Allow moderate violence but no graphic content
    const graphicPatterns = [
      /\b(gore|entrails|disembowel|eviscerat)/gi
    ];

    for (const pattern of graphicPatterns) {
      const matches = [...content.matchAll(pattern)];
      for (const match of matches) {
        const excerpt = extractExcerpt(content, match.index!);
        violations.push({
          forbiddenElement: 'PG-13 Rating',
          violationType: 'Graphic Content',
          location: `Near position ${match.index}`,
          excerpt,
          suggestion: 'Remove graphic descriptions for PG-13 rating'
        });
      }
    }
  }

  return violations;
}

/**
 * Extract excerpt around match position
 */
function extractExcerpt(content: string, position: number, contextLength: number = 50): string {
  const start = Math.max(0, position - contextLength);
  const end = Math.min(content.length, position + contextLength);
  let excerpt = content.slice(start, end);

  // Trim to word boundaries
  excerpt = excerpt.replace(/^\S+\s/, '').replace(/\s\S+$/, '');

  if (start > 0) excerpt = '...' + excerpt;
  if (end < content.length) excerpt = excerpt + '...';

  return excerpt;
}

/**
 * Check for unresolved verification markers
 */
export function checkVerificationMarkers(content: string): PolicyViolation[] {
  const violations: PolicyViolation[] = [];
  const markerPattern = /\[NEEDS[_ ]VERIFICATION:?\s*([^\]]+)\]/gi;
  const matches = [...content.matchAll(markerPattern)];

  for (const match of matches) {
    const excerpt = extractExcerpt(content, match.index!);
    violations.push({
      forbiddenElement: 'Unresolved Verification',
      violationType: 'Incomplete Content',
      location: `Near position ${match.index}`,
      excerpt,
      suggestion: `Resolve verification item: ${match[1]}`
    });
  }

  return violations;
}

/**
 * Validate source citations are present
 */
export function validateSourceCitations(content: string): PolicyValidationResult {
  const citationPattern = /^Source:\s*\/sources\/5etools\/[^\n]+$/m;
  const hasCitation = citationPattern.test(content);

  if (!hasCitation) {
    return {
      compliant: false,
      violations: [{
        forbiddenElement: 'Missing Source Citation',
        violationType: 'Required Metadata',
        location: 'Document header',
        excerpt: 'No source citation found',
        suggestion: 'Add source citation: Source: /sources/5etools/{category}/{entity}.json'
      }]
    };
  }

  return {
    compliant: true,
    violations: []
  };
}
