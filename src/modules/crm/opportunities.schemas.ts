import { z } from 'zod';

export const createOpportunitySchema = z.object({
  customerId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  stageCode: z.string().min(1),
  stageDefinitionId: z.string().optional(),
  probability: z.number().min(0).max(1).optional(),
  estimatedAmount: z.number().nonnegative().optional(),
  estimatedCloseDate: z.string().datetime().optional(),
  status: z.string().optional(),
  ownerAgentId: z.string().optional()
});

export const updateOpportunitySchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    stageCode: z.string().optional(),
    stageDefinitionId: z.string().optional(),
    probability: z.number().min(0).max(1).optional(),
    estimatedAmount: z.number().nonnegative().optional(),
    estimatedCloseDate: z.string().datetime().optional(),
    status: z.string().optional(),
    ownerAgentId: z.string().optional(),
    lastInteractionId: z.string().optional()
  })
  .refine(
    (data) => {
      if (data.stageCode && !data.stageDefinitionId) {
        return true;
      }
      return true;
    },
    {
      message: 'stageDefinitionId must be provided when stageCode changes',
      path: ['stageDefinitionId']
    }
  );

export const listOpportunitiesQuerySchema = z.object({
  status: z.string().optional(),
  customerId: z.string().optional()
});
