/**
 * Custom Flavor Input Model
 *
 * User-provided flavor specifications via CLI parameters.
 */

import { z } from 'zod';

/**
 * User input for custom flavor elements
 */
export interface CustomFlavorInput {
  /** Custom appearance description (--appearance parameter) */
  appearance?: string;

  /** Custom behavior description (--flavor parameter with behavior context) */
  behavior?: string;

  /** Custom personality description (--flavor parameter with personality context) */
  personality?: string;

  /** Path to setting document for tone application (--setting parameter) */
  settingPath?: string;
}

// Zod Schema for validation

export const CustomFlavorInputSchema = z.object({
  appearance: z.string().optional(),
  behavior: z.string().optional(),
  personality: z.string().optional(),
  settingPath: z.string().optional()
});
