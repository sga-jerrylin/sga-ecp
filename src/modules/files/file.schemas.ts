import { z } from 'zod';

export const createAttachmentSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  storagePath: z.string().min(1),
  checksum: z.string().optional(),
  tags: z.array(z.string()).optional(),
  links: z.array(
    z.object({
      targetType: z.string().min(1),
      targetId: z.string().min(1)
    })
  ).optional()
});

export const attachmentQuerySchema = z.object({
  targetType: z.string().optional(),
  targetId: z.string().optional()
});

export type CreateAttachmentInput = z.infer<typeof createAttachmentSchema>;

export const attachmentLinkSchema = z.object({
  targetType: z.string().min(1),
  targetId: z.string().min(1)
});
