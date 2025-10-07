import { z } from 'zod';

export const baseReportQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  projectId: z.string().optional()
});

export type BaseReportQuery = z.infer<typeof baseReportQuerySchema>;
