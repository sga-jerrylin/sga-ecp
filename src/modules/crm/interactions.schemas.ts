import { z } from 'zod';

export const createInteractionSchema = z
  .object({
    opportunityId: z.string().optional(),
    customerId: z.string().optional(),
    interactionType: z.string().min(1),
    title: z.string().optional(),
    startedAt: z.string().datetime(),
    endedAt: z.string().datetime().optional(),
    summary: z.string().optional(),
    transcript: z.string().optional(),
    attachments: z.array(z.string()).optional(),
    authorAgentId: z.string().optional()
  })
  .refine(
    (data) => Boolean(data.opportunityId || data.customerId),
    {
      message: 'Either opportunityId or customerId must be provided',
      path: ['opportunityId']
    }
  );

export const listInteractionQuerySchema = z.object({
  opportunityId: z.string().optional(),
  customerId: z.string().optional()
});
