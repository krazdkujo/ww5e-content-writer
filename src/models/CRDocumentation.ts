// CR Documentation model for challenge rating transparency

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface PartyParameters {
  partySize: number;
  partyLevel: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'deadly';
  calculatedCR: number;
}

export interface DirectCRParameters {
  specifiedCR: number;
}

export interface CustomAbilityDetails {
  sourceAbility: string;
  sourceBook: string;
  sourcePage?: number;
  modifications: string[];
  modificationExamples?: string[];
}

export interface AbilityContribution {
  abilityName: string;
  crImpact: number;
  category: 'offensive' | 'defensive' | 'utility';
  isCustom: boolean;
  customDetails: CustomAbilityDetails | null;
}

export interface ReferenceCreature {
  name: string;
  source: string;
  page?: number;
  cr: number;
  type?: string;
  role?: 'offensive' | 'defensive' | 'balanced';
}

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

// ============================================================================
// Zod Validation Schemas
// ============================================================================

const CRValueSchema = z.number().min(0).max(30);

export const PartyParametersSchema = z.object({
  partySize: z.number().int().min(1).max(8),
  partyLevel: z.number().int().min(1).max(20),
  difficulty: z.enum(['easy', 'medium', 'hard', 'deadly']),
  calculatedCR: CRValueSchema,
});

export const DirectCRParametersSchema = z.object({
  specifiedCR: CRValueSchema,
});

export const CustomAbilityDetailsSchema = z.object({
  sourceAbility: z.string().min(1),
  sourceBook: z.string().min(1),
  sourcePage: z.number().int().positive().optional(),
  modifications: z.array(z.string().min(1)).min(1),
  modificationExamples: z.array(z.string()).optional(),
});

export const AbilityContributionSchema = z.object({
  abilityName: z.string().min(1),
  crImpact: z.number(),
  category: z.enum(['offensive', 'defensive', 'utility']),
  isCustom: z.boolean(),
  customDetails: z.union([CustomAbilityDetailsSchema, z.null()]),
}).refine(
  (data) => (data.isCustom && data.customDetails !== null) || (!data.isCustom && data.customDetails === null),
  { message: 'customDetails required when isCustom=true, must be null otherwise' }
);

export const ReferenceCreatureSchema = z.object({
  name: z.string().min(1),
  source: z.string().min(1),
  page: z.number().int().positive().optional(),
  cr: CRValueSchema,
  type: z.string().optional(),
  role: z.enum(['offensive', 'defensive', 'balanced']).optional(),
});

export const CRDocumentationSchema = z.object({
  npcName: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  version: z.number().int().min(1),
  assignedCR: CRValueSchema,
  calculationMethod: z.enum(['party-based', 'direct-cr']),
  inputParameters: z.union([PartyParametersSchema, DirectCRParametersSchema]),
  referenceCreatures: z.array(ReferenceCreatureSchema).max(5).optional(),
  abilityBreakdown: z.array(AbilityContributionSchema).min(1),
  defensiveCR: CRValueSchema.optional(),
  offensiveCR: CRValueSchema.optional(),
  crVariance: z.number().min(0).optional(),
  generatedAt: z.string().datetime(),
});
