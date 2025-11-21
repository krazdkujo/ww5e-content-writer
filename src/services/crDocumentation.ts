// CR Documentation service for generating challenge rating explanations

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
