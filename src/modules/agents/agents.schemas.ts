import { z } from 'zod';

export const registerAgentSchema = z.object({
  employeeId: z.string().min(1, '工号不能为空'),
  nameCn: z.string().min(1, '中文名不能为空'),
  nameEn: z.string().optional(),
  role: z.string().min(1, '角色不能为空'),
  department: z.string().optional(),
  permissionLevel: z.enum(['admin', 'user']).optional().default('user')
});

export type RegisterAgentInput = z.infer<typeof registerAgentSchema>;

export const agentQuerySchema = z.object({
  status: z
    .enum(['ACTIVE', 'SUSPENDED', 'ARCHIVED'])
    .optional()
    .default('ACTIVE')
});
