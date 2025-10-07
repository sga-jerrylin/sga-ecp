import { z } from 'zod';

export const createExpenseSchema = z.object({
  projectId: z.string().min(1),
  supplier: z.string().min(1),
  memo: z.string().optional(),
  amount: z.number().positive(),
  currency: z.string().length(3).default('USD'),
  expenseDate: z.string().datetime(),
  paymentMethod: z.string().optional(),
  invoiceId: z.string().optional(),
  taxAmount: z.number().nonnegative().optional(),
  taxRate: z.number().min(0).max(1).optional(),
  equityTemplateId: z.string().optional(),
  allocationStrategyId: z.string().optional(),
  labels: z.array(z.string()).optional(),
  attachments: z.array(z.string()).optional()
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
