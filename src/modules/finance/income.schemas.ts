import { z } from 'zod';

export const createIncomeSchema = z.object({
  projectId: z.string().min(1),
  sourceParty: z.string().min(1),
  memo: z.string().optional(),
  amount: z.number().positive(),
  currency: z.string().length(3).default('USD'),
  receivedDate: z.string().datetime(),
  fxRate: z.number().positive().optional(),
  bankTransactionId: z.string().optional(),
  equityTemplateId: z.string().optional(),
  allocationStrategyId: z.string().optional(),
  labels: z.array(z.string()).optional(),
  attachments: z.array(z.string()).optional()
});

export type CreateIncomeInput = z.infer<typeof createIncomeSchema>;
