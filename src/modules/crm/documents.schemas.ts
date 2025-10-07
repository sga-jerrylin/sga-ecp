import { z } from 'zod';

export const createDocumentSchema = z
  .object({
    opportunityId: z.string().optional(),
    customerId: z.string().optional(),
    docType: z.string().min(1),
    title: z.string().optional(),
    fullText: z.string().optional(),
    summaryText: z.string().optional(),
    authorAgentId: z.string().optional(),
    version: z.number().int().positive().optional(),
    status: z.string().optional(),
    sourceFileUrl: z.string().url().optional(),
    tags: z.array(z.string()).optional()
  })
  .refine(
    (data) => Boolean(data.opportunityId || data.customerId),
    {
      message: 'Document must relate to an opportunity or customer',
      path: ['opportunityId']
    }
  );

export const listDocumentQuerySchema = z.object({
  opportunityId: z.string().optional(),
  customerId: z.string().optional()
});
