import { z } from 'zod';

export const createProjectRevenueSchema = z.object({
  projectId: z.string().min(1),
  milestoneId: z.string().optional(),
  amount: z.number().nonnegative(),
  currency: z.string().length(3).default('USD'),
  invoiceId: z.string().optional(),
  expectedDate: z.string().datetime().optional(),
  actualDate: z.string().datetime().optional(),
  status: z.enum(['PENDING', 'PARTIAL', 'RECEIVED', 'CANCELLED']).optional()
});

export const updateProjectRevenueSchema = createProjectRevenueSchema
  .omit({ projectId: true })
  .partial();

export const createProjectCostSchema = z.object({
  projectId: z.string().min(1),
  costType: z.string().min(1),
  amount: z.number().nonnegative(),
  currency: z.string().length(3).default('USD'),
  incurredDate: z.string().datetime().optional(),
  relatedTaskId: z.string().optional(),
  description: z.string().optional()
});

export const updateProjectCostSchema = createProjectCostSchema
  .omit({ projectId: true })
  .partial();

export const createProjectAllocationSchema = z.object({
  projectId: z.string().min(1),
  costType: z.string().min(1),
  baseEntity: z.string().min(1),
  allocatedAmount: z.number().nonnegative(),
  allocationDate: z.string().datetime().optional(),
  remarks: z.string().optional()
});

export const updateProjectAllocationSchema = createProjectAllocationSchema
  .omit({ projectId: true })
  .partial();
