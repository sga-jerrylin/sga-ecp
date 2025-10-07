import { z } from 'zod';

const projectTypeEnum = [
  'PRE_SALES',
  'DELIVERY',
  'IMPLEMENTATION',
  'RND',
  'MAINTENANCE'
] as const;

const projectStatusEnum = [
  'DRAFT',
  'INITIATED',
  'PLANNING',
  'EXECUTING',
  'MONITORING',
  'CLOSING',
  'COMPLETED',
  'ON_HOLD',
  'CANCELLED',
  'ARCHIVED'
] as const;

export const createProjectSchema = z.object({
  name: z.string().min(1),
  projectType: z.enum(projectTypeEnum).default('DELIVERY'),
  customerId: z.string().optional(),
  contractId: z.string().optional(),
  status: z.enum(projectStatusEnum).default('DRAFT'),
  currentPhase: z.string().optional(),
  startDate: z.string().datetime().optional(),
  plannedEndDate: z.string().datetime().optional(),
  actualEndDate: z.string().datetime().optional(),
  managerAgentId: z.string().optional(),
  budgetAmount: z.number().nonnegative().optional(),
  currency: z.string().length(3).default('USD'),
  description: z.string().optional(),
  customFields: z
    .array(
      z.object({
        key: z.string().min(1),
        value: z.string().optional()
      })
    )
    .optional()
});

export const updateProjectSchema = createProjectSchema
  .omit({ name: true, projectType: true })
  .partial()
  .extend({
    name: z.string().min(1).optional(),
    projectType: z.enum(projectTypeEnum).optional(),
    actualEndDate: z.string().datetime().optional()
  });

export const listProjectQuerySchema = z.object({
  status: z.enum(projectStatusEnum).optional(),
  projectType: z.enum(projectTypeEnum).optional(),
  managerAgentId: z.string().optional(),
  customerId: z.string().optional(),
  keyword: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});

export const transitionProjectSchema = z.object({
  newStatus: z.enum(projectStatusEnum),
  newPhase: z.string().optional(),
  reason: z.string().optional(),
  effectiveDate: z.string().datetime().optional()
});
