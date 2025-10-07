import { z } from 'zod';

export const createEquityEntitySchema = z.object({
  name: z.string().min(1),
  type: z.enum(['PERSON', 'COMPANY', 'AGENT']),
  contact: z.record(z.any()).optional(),
  payoutAccount: z.record(z.any()).optional()
});

export const createEquityTemplateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  lines: z
    .array(
      z.object({
        equityEntityId: z.string().min(1),
        role: z.string().min(1),
        shareRatio: z.number().min(0).max(1)
      })
    )
    .min(1)
});

export const applyEquityTemplateSchema = z.object({
  ledgerEntryId: z.string().min(1),
  templateId: z.string().min(1)
});

export const settlementTransitionSchema = z.object({
  action: z.enum(['confirm', 'reject']),
  notes: z.string().optional()
});

export type CreateEquityEntityInput = z.infer<typeof createEquityEntitySchema>;
export type CreateEquityTemplateInput = z.infer<typeof createEquityTemplateSchema>;
