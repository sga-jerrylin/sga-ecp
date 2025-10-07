import { z } from 'zod';

export const createAllocationRuleSchema = z.object({
  name: z.string().min(1),
  strategy: z.enum(['FIXED_RATIO', 'REVENUE_RATIO', 'CUSTOM_FORMULA']),
  config: z.record(z.any()).default({}),
  isDefault: z.boolean().optional()
});

export const applyAllocationSchema = z.object({
  ledgerEntryId: z.string().min(1),
  ruleId: z.string().min(1),
  ratioOverride: z.number().min(0).max(1).optional(),
  note: z.string().optional()
});

export type CreateAllocationRuleInput = z.infer<typeof createAllocationRuleSchema>;
export type ApplyAllocationInput = z.infer<typeof applyAllocationSchema>;
