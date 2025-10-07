import { z } from 'zod';

const taskStatusEnum = [
  'NOT_STARTED',
  'IN_PROGRESS',
  'BLOCKED',
  'DELAYED',
  'COMPLETED',
  'CANCELLED'
] as const;

const taskPriorityEnum = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

export const createTaskSchema = z.object({
  projectId: z.string().min(1),
  parentTaskId: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  assigneeAgentId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional(),
  actualEndDate: z.string().datetime().optional(),
  status: z.enum(taskStatusEnum).default('NOT_STARTED'),
  priority: z.enum(taskPriorityEnum).default('MEDIUM'),
  estimatedEffort: z.number().nonnegative().optional(),
  actualEffort: z.number().nonnegative().optional(),
  costAllocated: z.number().nonnegative().optional(),
  remarks: z.string().optional(),
  attachments: z.array(z.string()).optional(),
  dependencies: z
    .array(
      z.object({
        taskId: z.string().min(1),
        type: z
          .enum(['FINISH_TO_START', 'FINISH_TO_FINISH', 'START_TO_START', 'START_TO_FINISH'])
          .optional()
      })
    )
    .optional()
});

export const updateTaskSchema = createTaskSchema
  .omit({ projectId: true })
  .partial()
  .extend({
    status: z.enum(taskStatusEnum).optional(),
    priority: z.enum(taskPriorityEnum).optional(),
    actualEndDate: z.string().datetime().optional()
  });

export const listTaskQuerySchema = z.object({
  status: z.enum(taskStatusEnum).optional(),
  assigneeAgentId: z.string().optional(),
  dueFrom: z.string().datetime().optional(),
  dueTo: z.string().datetime().optional(),
  priority: z.enum(taskPriorityEnum).optional()
});
