import { z } from 'zod';

export const projectReportQuerySchema = z.object({
  projectId: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});

export const resourceReportQuerySchema = z.object({
  assigneeAgentId: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});
