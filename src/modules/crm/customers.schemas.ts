import { z } from 'zod';

export const createCustomerSchema = z.object({
  customerName: z.string().min(1),
  companyName: z.string().optional(),
  // 老板信息
  bossName: z.string().optional(),
  bossPhone: z.string().optional(),
  // 对接人信息
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  // 原有字段（保留兼容性）
  primaryContact: z.string().optional(),
  primaryEmail: z.string().email().optional(),
  primaryPhone: z.string().optional(),
  jobTitle: z.string().optional(),
  industry: z.string().optional(),
  source: z.string().optional(),
  // 商机来源信息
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

export const updateCustomerSchema = createCustomerSchema.partial();

export const listCustomerQuerySchema = z.object({
  status: z.string().optional(),
  search: z.string().optional()
});
