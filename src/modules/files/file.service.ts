import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  attachmentLinkSchema,
  attachmentQuerySchema,
  createAttachmentSchema
} from './file.schemas.js';

export async function createAttachment(agent: AgentContext, payload: unknown) {
  const data = createAttachmentSchema.parse(payload);

  const attachment = await prisma.attachment.create({
    data: {
      agentId: agent.tenantId,
      fileName: data.fileName,
      mimeType: data.mimeType,
      sizeBytes: data.sizeBytes,
      storagePath: data.storagePath,
      checksum: data.checksum,
      tags: data.tags ?? []
    }
  });

  if (data.links && data.links.length > 0) {
    await prisma.attachmentLink.createMany({
      data: data.links.map((link) => ({
        attachmentId: attachment.id,
        targetType: link.targetType,
        targetId: link.targetId
      }))
    });
  }

  const links = await prisma.attachmentLink.findMany({
    where: { attachmentId: attachment.id }
  });

  return { ...attachment, linkedRecords: links };
}

export async function listAttachments(agent: AgentContext, query: unknown) {
  const filters = attachmentQuerySchema.parse(query);

  let attachmentIds: string[] | undefined;

  if (filters.targetId || filters.targetType) {
    const links = await prisma.attachmentLink.findMany({
      where: {
        ...(filters.targetId ? { targetId: filters.targetId } : {}),
        ...(filters.targetType ? { targetType: filters.targetType } : {})
      },
      select: { attachmentId: true }
    });
    attachmentIds = links.map((link) => link.attachmentId);
  }

  const attachments = await prisma.attachment.findMany({
    where: {
      agentId: agent.tenantId,
      ...(attachmentIds ? { id: { in: attachmentIds } } : {})
    },
    orderBy: { createdAt: 'desc' }
  });

  const links = attachments.length
    ? await prisma.attachmentLink.findMany({
        where: { attachmentId: { in: attachments.map((item) => item.id) } }
      })
    : [];

  const linkMap = links.reduce<Record<string, typeof links>>((acc, link) => {
    acc[link.attachmentId] = acc[link.attachmentId] ?? [];
    acc[link.attachmentId].push(link);
    return acc;
  }, {});

  return attachments.map((attachment) => ({
    ...attachment,
    linkedRecords: linkMap[attachment.id] ?? []
  }));
}

export async function linkAttachment(agent: AgentContext, attachmentId: string, payload: unknown) {
  const data = attachmentLinkSchema.parse(payload);

  const attachment = await prisma.attachment.findFirst({
    where: {
      id: attachmentId,
      agentId: agent.tenantId
    }
  });

  if (!attachment) {
    throw new Error('Attachment not found');
  }

  return prisma.attachmentLink.create({
    data: {
      attachmentId,
      targetType: data.targetType,
      targetId: data.targetId
    }
  });
}
