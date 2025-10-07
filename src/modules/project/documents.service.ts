import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createProjectDocumentSchema,
  updateProjectDocumentSchema
} from './documents.schemas.js';
import { recordProjectChange } from './shared/change-log.service.js';

export async function createProjectDocument(agent: AgentContext, payload: unknown) {
  const data = createProjectDocumentSchema.parse(payload);

  const project = await prisma.project.findFirst({
    where: { id: data.projectId, agentId: agent.tenantId }
  });
  if (!project) {
    throw new Error('Project not found');
  }

  const document = await prisma.projectDocument.create({
    data: {
      projectId: data.projectId,
      taskId: data.taskId,
      milestoneId: data.milestoneId,
      docType: data.docType,
      title: data.title,
      fullText: data.fullText,
      summaryText: data.summaryText,
      authorAgentId: data.authorAgentId ?? agent.tenantId,
      version: data.version ?? 1,
      status: data.status ?? 'DRAFT',
      attachments: data.attachments,
      comments: data.comments
    }
  });

  await recordProjectChange(agent, data.projectId, 'DOCUMENT', document.id, 'CREATED', document);

  return document;
}

export async function getProjectDocument(agent: AgentContext, id: string) {
  const document = await prisma.projectDocument.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!document) {
    throw new Error('Document not found');
  }

  return document;
}

export async function updateProjectDocument(
  agent: AgentContext,
  id: string,
  payload: unknown
) {
  const data = updateProjectDocumentSchema.parse(payload);

  const document = await prisma.projectDocument.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!document) {
    throw new Error('Document not found');
  }

  const updated = await prisma.projectDocument.update({
    where: { id },
    data
  });

  await recordProjectChange(agent, document.projectId, 'DOCUMENT', id, 'UPDATED', payload);

  return updated;
}

export async function listProjectDocuments(agent: AgentContext, projectId: string) {
  return prisma.projectDocument.findMany({
    where: {
      projectId,
      project: {
        agentId: agent.tenantId
      }
    },
    orderBy: { updatedAt: 'desc' }
  });
}

export async function listTaskDocuments(agent: AgentContext, taskId: string) {
  return prisma.projectDocument.findMany({
    where: {
      taskId,
      project: {
        agentId: agent.tenantId
      }
    },
    orderBy: { updatedAt: 'desc' }
  });
}
