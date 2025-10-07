import { z } from 'zod';

const triggerEnum = ['DATE', 'STATUS_CHANGE', 'OVERDUE', 'MANUAL', 'CUSTOM'] as const;
const notificationStatusEnum = ['PENDING', 'SENT', 'READ', 'HANDLED'] as const;

export const createNotificationRuleSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(1),
  triggerType: z.enum(triggerEnum),
  triggerConfig: z.any(),
  channels: z.array(z.string()).min(1),
  isActive: z.boolean().optional()
});

export const updateNotificationRuleSchema = createNotificationRuleSchema
  .omit({ projectId: true, triggerType: true, triggerConfig: true, channels: true })
  .partial()
  .extend({
    triggerConfig: z.any().optional(),
    channels: z.array(z.string()).min(1).optional()
  });

export const triggerNotificationSchema = z.object({
  context: z.any().optional()
});

export const updateNotificationStatusSchema = z.object({
  status: z.enum(notificationStatusEnum),
  timestamp: z.string().datetime().optional()
});
