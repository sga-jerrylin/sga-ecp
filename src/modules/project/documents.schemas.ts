import { z } from 'zod';

const docTypeEnum = [
  'PROPOSAL',
  'REPORT',
  'DESIGN',
  'ACCEPTANCE',
  'CONTRACT',
  'TECHNICAL',
  'OTHER'
] as const;

const docStatusEnum = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'DELIVERED', 'ARCHIVED'] as const;

export const createProjectDocumentSchema = z.object({
  projectId: z.string().min(1),
  taskId: z.string().optional(),
  milestoneId: z.string().optional(),
  docType: z.enum(docTypeEnum),
  title: z.string().optional(),
  fullText: z.string().optional(),
  summaryText: z.string().optional(),
  authorAgentId: z.string().optional(),
  version: z.number().int().positive().optional(),
  status: z.enum(docStatusEnum).optional(),
  attachments: z.any().optional(),
  comments: z.any().optional()
});

export const updateProjectDocumentSchema = createProjectDocumentSchema
  .omit({ projectId: true, docType: true })
  .partial()
  .extend({
    docType: z.enum(docTypeEnum).optional()
  });
