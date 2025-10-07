import { z } from 'zod';

export const createStageSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  orderIndex: z.number().int().nonnegative().default(0),
  defaultProbability: z.number().min(0).max(1).optional(),
  isWonStage: z.boolean().optional(),
  isLostStage: z.boolean().optional()
});

export const updateStageSchema = createStageSchema.partial();
