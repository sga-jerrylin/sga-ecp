import { z } from 'zod';

export const createContractSchema = z.object({
  projectId: z.string().min(1),
  contractNo: z.string().min(1),
  totalAmount: z.number().nonnegative(),
  currency: z.string().length(3).default('USD'),
  signDate: z.string().datetime().optional(),
  effectiveDate: z.string().datetime().optional(),
  expiryDate: z.string().datetime().optional(),
  deliverables: z.any().optional(),
  paymentTerms: z.any().optional(),
  changeRequests: z.any().optional()
});

export const updateContractSchema = createContractSchema.partial().omit({
  projectId: true
});

export const createMilestoneSchema = z.object({
  name: z.string().min(1),
  deliverableDesc: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  paymentPercentage: z.number().min(0).max(1).optional(),
  paymentDueDate: z.string().datetime().optional()
});

export const updateMilestoneSchema = createMilestoneSchema.partial();

export const milestoneStatusUpdateSchema = z.object({
  action: z.enum(['mark_delivered', 'mark_paid']),
  date: z.string().datetime().optional()
});
