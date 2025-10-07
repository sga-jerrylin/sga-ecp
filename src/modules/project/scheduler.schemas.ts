import { z } from 'zod';

export const schedulerQuerySchema = z.object({
  agentId: z.string().optional(),
  projectIds: z.array(z.string()).optional(),
  limit: z.number().int().positive().max(50).optional()
});

export const reorderTasksSchema = z.object({
  projectId: z.string().min(1),
  context: z
    .object({
      reason: z.enum(['NEW_TASK', 'DELAY', 'RESOURCE_CONFLICT', 'MANUAL']).default('MANUAL'),
      note: z.string().optional()
    })
    .optional()
});
