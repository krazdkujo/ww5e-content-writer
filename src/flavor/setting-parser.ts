/**
 * Setting Document Parser
 *
 * Extracts tone descriptors, voice guidelines, and forbidden elements from setting documents.
 * Used by the flavor agent to apply consistent tone to generated content.
 */

import { readFile } from 'fs/promises';
import { z } from 'zod';

/**
 * Parsed setting document structure
 */
export interface SettingDocument {
  name: string;
  toneDescriptors: string[];
  targetAudience: string;
  contentPolicy: string;
  voiceGuidelines: VoiceGuideline[];
  forbiddenElements: string[];
  rawContent: string;
}

/**
 * Voice guideline with examples
 */
export interface VoiceGuideline {
  category: string;
  useExamples: string[];
  avoidExamples: string[];
}

/**
 * Error thrown when setting document is invalid
 */
export class InvalidSettingError extends Error {
  constructor(public filePath: string, public missingSections: string[]) {
    super(`Invalid setting document: ${filePath}. Missing sections: ${missingSections.join(', ')}`);
    this.name = 'InvalidSettingError';
  }
}

/**
 * Parse setting document from markdown file
 */
export async function parseSettingDocument(filePath: string): Promise<SettingDocument> {
  const content = await readFile(filePath, 'utf-8');

  // Extract setting name from first heading
  const nameMatch = content.match(/^#\s+Setting:\s+(.+)$/m);
  const name = nameMatch ? nameMatch[1].trim() : 'Unknown';

  // Extract tone descriptors
  const toneMatch = content.match(/\*\*Tone Descriptors\*\*:\s+(.+)$/m);
  const toneDescriptors = toneMatch
    ? toneMatch[1].split(',').map(t => t.trim())
    : [];

  // Extract target audience
  const audienceMatch = content.match(/\*\*Target Audience\*\*:\s+(.+)$/m);
  const targetAudience = audienceMatch ? audienceMatch[1].trim() : '';

  // Extract content policy
  const policyMatch = content.match(/\*\*Content Policy\*\*:\s+(.+)$/m);
  const contentPolicy = policyMatch ? policyMatch[1].trim() : '';

  // Extract voice guidelines
  const voiceGuidelines = extractVoiceGuidelines(content);

  // Extract forbidden elements
  const forbiddenElements = extractForbiddenElements(content);

  // Validate required sections
  const missingSections: string[] = [];
  if (toneDescriptors.length === 0) missingSections.push('Tone Descriptors');
  if (voiceGuidelines.length === 0) missingSections.push('Voice Guidelines');
  if (!targetAudience) missingSections.push('Target Audience');
  if (!contentPolicy) missingSections.push('Content Policy');

  if (missingSections.length > 0) {
    throw new InvalidSettingError(filePath, missingSections);
  }

  return {
    name,
    toneDescriptors,
    targetAudience,
    contentPolicy,
    voiceGuidelines,
    forbiddenElements,
    rawContent: content
  };
}

/**
 * Extract voice guidelines with use/avoid examples
 */
function extractVoiceGuidelines(content: string): VoiceGuideline[] {
  const guidelines: VoiceGuideline[] = [];

  // Find voice guidelines section
  const voiceSection = extractSection(content, '## Voice Guidelines');
  if (!voiceSection) return guidelines;

  // Extract subsections (e.g., ### Examples, **Appearance Descriptions**)
  const subsections = voiceSection.split(/(?=###|\*\*[A-Z])/);

  for (const subsection of subsections) {
    const categoryMatch = subsection.match(/(?:###|^\*\*)\s*(.+?)(?:\*\*)?:?\s*$/m);
    if (!categoryMatch) continue;

    const category = categoryMatch[1].trim();
    const useExamples: string[] = [];
    const avoidExamples: string[] = [];

    // Extract "Use:" examples
    const useMatches = subsection.matchAll(/[-*]\s+Use:\s*(.+?)$/gm);
    for (const match of useMatches) {
      useExamples.push(match[1].trim().replace(/^["']|["']$/g, ''));
    }

    // Extract "Avoid:" examples
    const avoidMatches = subsection.matchAll(/[-*]\s+Avoid:\s*(.+?)$/gm);
    for (const match of avoidMatches) {
      avoidExamples.push(match[1].trim().replace(/^["']|["']$/g, ''));
    }

    if (useExamples.length > 0 || avoidExamples.length > 0) {
      guidelines.push({ category, useExamples, avoidExamples });
    }
  }

  return guidelines;
}

/**
 * Extract forbidden elements list
 */
function extractForbiddenElements(content: string): string[] {
  const forbiddenSection = extractSection(content, '## Forbidden Elements');
  if (!forbiddenSection) return [];

  const elements: string[] = [];
  const matches = forbiddenSection.matchAll(/^[-*]\s+(.+?)$/gm);

  for (const match of matches) {
    elements.push(match[1].trim());
  }

  return elements;
}

/**
 * Extract markdown section by heading
 */
function extractSection(content: string, heading: string): string | null {
  const headingRegex = new RegExp(`^${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm');
  const match = content.match(headingRegex);

  if (!match) return null;

  const startIndex = match.index! + match[0].length;
  const remainingContent = content.slice(startIndex);

  // Find next heading at same or higher level
  const nextHeadingMatch = remainingContent.match(/^#{1,2}\s+/m);
  const endIndex = nextHeadingMatch ? nextHeadingMatch.index : remainingContent.length;

  return remainingContent.slice(0, endIndex).trim();
}

/**
 * Get neutral/default tone for when no setting is provided
 */
export function getNeutralTone(): SettingDocument {
  return {
    name: 'Neutral (Player\'s Handbook)',
    toneDescriptors: ['descriptive', 'informative', 'balanced'],
    targetAudience: 'General audience (PG-13)',
    contentPolicy: 'No graphic violence, no horror themes, suitable for family play',
    voiceGuidelines: [
      {
        category: 'General',
        useExamples: [
          'The vampire appears as it did in life, though pale and with glowing red eyes',
          'It moves with supernatural grace'
        ],
        avoidExamples: [
          'Its eyes burn with unholy hunger',
          'The vampire swooshes its cape dramatically'
        ]
      }
    ],
    forbiddenElements: [
      'Excessive violence',
      'Horror imagery',
      'Campy humor'
    ],
    rawContent: ''
  };
}
