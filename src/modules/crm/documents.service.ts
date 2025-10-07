import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createDocumentSchema,
  listDocumentQuerySchema
} from './documents.schemas.js';

export async function createDocument(agent: AgentContext, payload: unknown) {
  const data = createDocumentSchema.parse(payload);

  return prisma.crmDocument.create({
    data: {
      agentId: agent.tenantId,
      opportunityId: data.opportunityId,
      customerId: data.customerId,
      docType: data.docType,
      title: data.title,
      fullText: data.fullText,
      summaryText: data.summaryText,
      authorAgentId: data.authorAgentId,
      version: data.version ?? 1,
      status: data.status ?? 'draft',
      sourceFileUrl: data.sourceFileUrl,
      tags: data.tags ?? []
    }
  });
}

export async function listDocuments(agent: AgentContext, query: unknown) {
  const filters = listDocumentQuerySchema.parse(query);

  return prisma.crmDocument.findMany({
    where: {
      agentId: agent.tenantId,
      ...(filters.opportunityId ? { opportunityId: filters.opportunityId } : {}),
      ...(filters.customerId ? { customerId: filters.customerId } : {})
    },
    orderBy: { uploadedAt: 'desc' }
  });
}
