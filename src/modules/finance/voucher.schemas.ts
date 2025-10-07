import { z } from 'zod';

const voucherLineSchema = z.object({
  description: z.string().optional(),
  debitAccountId: z.string().optional(),
  creditAccountId: z.string().optional(),
  debitAmount: z.number().nonnegative().optional(),
  creditAmount: z.number().nonnegative().optional(),
  projectId: z.string().optional()
});

export const createVoucherSchema = z.object({
  number: z.string().min(1),
  issueDate: z.string().datetime().optional(),
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
  lines: z.array(voucherLineSchema).min(1)
});

export const transitionVoucherSchema = z.object({
  action: z.enum(['confirm', 'void'])
});

export type CreateVoucherInput = z.infer<typeof createVoucherSchema>;
