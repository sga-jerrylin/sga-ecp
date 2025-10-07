import { z } from 'zod';

const todoPriorityEnum = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
const todoStatusEnum = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DEFERRED'] as const;
const todoSourceEnum = ['AUTO_GENERATED', 'MANUAL', 'FROM_TASK', 'FROM_MILESTONE'] as const;

export const createTodoSchema = z.object({
  todoDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  priority: z.enum(todoPriorityEnum).default('MEDIUM'),
  relatedTaskId: z.string().optional(),
  relatedProjectId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  customData: z.any().optional()
});

export const updateTodoSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  priority: z.enum(todoPriorityEnum).optional(),
  status: z.enum(todoStatusEnum).optional(),
  tags: z.array(z.string()).optional(),
  customData: z.any().optional()
});

export const listTodoQuerySchema = z.object({
  todoDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(todoStatusEnum).optional(),
  priority: z.enum(todoPriorityEnum).optional(),
  source: z.enum(todoSourceEnum).optional()
});

export const batchUpdateTodoSchema = z.object({
  todoIds: z.array(z.string()).min(1),
  status: z.enum(todoStatusEnum).optional(),
  priority: z.enum(todoPriorityEnum).optional()
});

