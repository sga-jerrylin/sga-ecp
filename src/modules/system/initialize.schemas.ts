import { z } from 'zod';

// 客户导入 Schema
export const importCustomerSchema = z.object({
  customerName: z.string().min(1),
  companyName: z.string().optional(),
  bossName: z.string().optional(),
  bossPhone: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  primaryContact: z.string().optional(),
  primaryEmail: z.string().email().optional(),
  primaryPhone: z.string().optional(),
  jobTitle: z.string().optional(),
  industry: z.string().optional(),
  source: z.string().optional(),
  opportunityChannel: z.string().optional(), // 商机渠道
  channelInfo: z.string().optional(),        // 渠道信息
  status: z.string().optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
  addressLine: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional()
});

// 项目导入 Schema
export const importProjectSchema = z.object({
  name: z.string().min(1),
  projectType: z.enum(['PRE_SALES', 'DELIVERY', 'IMPLEMENTATION', 'RND', 'MAINTENANCE']).optional(),
  customerName: z.string().optional(),
  status: z.enum(['DRAFT', 'INITIATED', 'PLANNING', 'EXECUTING', 'MONITORING', 'CLOSING', 'COMPLETED', 'ON_HOLD', 'CANCELLED', 'ARCHIVED']).optional(),
  currentPhase: z.string().optional(),
  startDate: z.string().datetime().optional(),
  plannedEndDate: z.string().datetime().optional(),
  actualEndDate: z.string().datetime().optional(),
  budgetAmount: z.number().nonnegative().optional(),
  currency: z.string().length(3).optional(),
  description: z.string().optional()
});

// 合同导入 Schema
export const importContractSchema = z.object({
  projectName: z.string().min(1),
  contractNo: z.string().min(1),
  totalAmount: z.number().positive(),
  currency: z.string().length(3).optional(),
  signDate: z.string().datetime().optional(),
  effectiveDate: z.string().datetime().optional(),
  expiryDate: z.string().datetime().optional(),
  fullText: z.string().optional(),
  summary: z.string().optional(),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'COMPLETED', 'TERMINATED', 'EXPIRED']).optional()
});

// 里程碑导入 Schema
export const importMilestoneSchema = z.object({
  projectName: z.string().min(1),
  contractNo: z.string().optional(),
  name: z.string().min(1),
  dueDate: z.string().datetime().optional(),
  paymentDueDate: z.string().datetime().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELAYED', 'CANCELLED']).optional(),
  deliverableDesc: z.string().optional()
});

// 任务导入 Schema
export const importTaskSchema = z.object({
  projectName: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  dueDate: z.string().datetime().optional(),
  estimatedHours: z.number().nonnegative().optional(),
  actualHours: z.number().nonnegative().optional()
});

// 收入导入 Schema
export const importIncomeSchema = z.object({
  projectName: z.string().min(1),
  sourceParty: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().length(3).optional(),
  receivedDate: z.string().datetime(),
  memo: z.string().optional()
});

// 支出导入 Schema
export const importExpenseSchema = z.object({
  projectName: z.string().min(1),
  supplier: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().length(3).optional(),
  expenseDate: z.string().datetime(),
  memo: z.string().optional(),
  paymentMethod: z.string().optional(),
  invoiceId: z.string().optional(),
  taxAmount: z.number().nonnegative().optional(),
  taxRate: z.number().min(0).max(1).optional(),
  // 费用分摊配置（由前端输入）
  allocationMethod: z.enum(['BY_REVENUE', 'BY_HOURS', 'FIXED_RATIO', 'NO_ALLOCATION']).optional(),
  allocationRatio: z.number().min(0).max(1).optional(), // 固定比例（0-1）
  allocationNote: z.string().optional() // 分摊说明
});

// 现金余额 Schema
export const cashBalanceSchema = z.object({
  amount: z.number(),
  currency: z.string().length(3).optional(),
  asOfDate: z.string().datetime(),
  memo: z.string().optional()
});

// Agent 信息 Schema
export const agentInfoSchema = z.object({
  employeeId: z.string().min(1, '工号不能为空'),
  nameCn: z.string().min(1, '中文名不能为空'),
  nameEn: z.string().optional(),
  role: z.string().min(1, '角色不能为空'),
  department: z.string().optional(),
  permissionLevel: z.enum(['admin', 'user']).optional().default('user') // 权限级别
});

// 公司配置 Schema
export const companyConfigSchema = z.object({
  totalMonthlySalary: z.number().nonnegative().optional(), // 公司月薪总额（所有员工工资总和）
  salaryAllocationMethod: z.enum(['BY_HOURS', 'BY_REVENUE', 'FIXED_RATIO']).optional().default('BY_HOURS') // 工资分摊方式
});

// 完整导入 Schema
export const initializeSystemSchema = z.object({
  agent: agentInfoSchema,
  companyConfig: companyConfigSchema.optional(), // 公司配置（月薪总额等）
  customers: z.array(importCustomerSchema).optional(),
  projects: z.array(importProjectSchema).optional(),
  contracts: z.array(importContractSchema).optional(),
  milestones: z.array(importMilestoneSchema).optional(),
  tasks: z.array(importTaskSchema).optional(),
  income: z.array(importIncomeSchema).optional(),
  expense: z.array(importExpenseSchema).optional(),
  cashBalance: cashBalanceSchema.optional()
});

export type ImportCustomerInput = z.infer<typeof importCustomerSchema>;
export type ImportProjectInput = z.infer<typeof importProjectSchema>;
export type ImportContractInput = z.infer<typeof importContractSchema>;
export type ImportMilestoneInput = z.infer<typeof importMilestoneSchema>;
export type ImportTaskInput = z.infer<typeof importTaskSchema>;
export type ImportIncomeInput = z.infer<typeof importIncomeSchema>;
export type ImportExpenseInput = z.infer<typeof importExpenseSchema>;
export type CashBalanceInput = z.infer<typeof cashBalanceSchema>;
export type AgentInfoInput = z.infer<typeof agentInfoSchema>;
export type InitializeSystemInput = z.infer<typeof initializeSystemSchema>;

