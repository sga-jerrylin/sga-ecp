import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createProjectSchema,
  listProjectQuerySchema,
  transitionProjectSchema,
  updateProjectSchema
} from './projects.schemas.js';
import { recordProjectChange } from './shared/change-log.service.js';

export async function createProject(agent: AgentContext, payload: unknown) {
  const data = createProjectSchema.parse(payload);

  const project = await prisma.project.create({
    data: {
      agentId: agent.tenantId,
      name: data.name,
      projectType: data.projectType,
      customerId: data.customerId,
      contractId: data.contractId,
      status: data.status,
      currentPhase: data.currentPhase,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      plannedEndDate: data.plannedEndDate ? new Date(data.plannedEndDate) : undefined,
      managerAgentId: data.managerAgentId,
      budgetAmount:
        typeof data.budgetAmount === 'number' ? new Prisma.Decimal(data.budgetAmount) : undefined,
      currency: data.currency ?? 'USD',
      description: data.description,
      customFields: data.customFields
        ? {
            create: data.customFields.map((field) => ({
              key: field.key,
              value: field.value ?? ''
            }))
          }
        : undefined
    },
    include: {
      customFields: true
    }
  });

  await recordProjectChange(agent, project.id, 'PROJECT', project.id, 'CREATED', project);

  return project;
}

export async function listProjects(agent: AgentContext, query: unknown) {
  const filters = listProjectQuerySchema.parse(query);

  return prisma.project.findMany({
    where: {
      agentId: agent.tenantId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.projectType ? { projectType: filters.projectType } : {}),
      ...(filters.managerAgentId ? { managerAgentId: filters.managerAgentId } : {}),
      ...(filters.customerId ? { customerId: filters.customerId } : {}),
      ...(filters.keyword
        ? {
            OR: [
              { name: { contains: filters.keyword, mode: 'insensitive' } },
              { description: { contains: filters.keyword, mode: 'insensitive' } }
            ]
          }
        : {}),
      ...(filters.from || filters.to
        ? {
            createdAt: {
              ...(filters.from ? { gte: new Date(filters.from) } : {}),
              ...(filters.to ? { lte: new Date(filters.to) } : {})
            }
          }
        : {})
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      financeSummary: true,
      milestones: {
        select: { id: true, name: true, status: true, dueDate: true }
      },
      tasks: {
        select: { id: true, name: true, status: true, dueDate: true },
        take: 5,
        orderBy: { updatedAt: 'desc' }
      }
    }
  });
}

export async function getProjectDetail(agent: AgentContext, id: string) {
  const project = await prisma.project.findFirst({
    where: {
      id,
      agentId: agent.tenantId
    },
    include: {
      customFields: true,
      contracts: {
        include: { milestones: true }
      },
      milestones: true,
      tasks: {
        include: {
          dependencies: true,
          dependents: true,
          documents: true
        }
      },
      documents: true,
      revenues: true,
      costs: true,
      allocations: true,
      financeSummary: true
    }
  });

  if (!project) {
    throw new Error('Project not found');
  }

  return project;
}

export async function updateProject(agent: AgentContext, id: string, payload: unknown) {
  const data = updateProjectSchema.parse(payload);

  const existing = await prisma.project.findFirst({
    where: { id, agentId: agent.tenantId }
  });

  if (!existing) {
    throw new Error('Project not found');
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : existing.startDate,
      plannedEndDate: data.plannedEndDate ? new Date(data.plannedEndDate) : existing.plannedEndDate,
      actualEndDate: data.actualEndDate ? new Date(data.actualEndDate) : existing.actualEndDate,
      budgetAmount:
        typeof data.budgetAmount === 'number'
          ? new Prisma.Decimal(data.budgetAmount)
          : existing.budgetAmount,
      customFields: data.customFields
        ? {
            deleteMany: {},
            create: data.customFields.map((field) => ({
              key: field.key,
              value: field.value ?? ''
            }))
          }
        : undefined
    },
    include: {
      customFields: true
    }
  });

  await recordProjectChange(agent, id, 'PROJECT', id, 'UPDATED', data);

  return updated;
}

export async function transitionProject(agent: AgentContext, id: string, payload: unknown) {
  const data = transitionProjectSchema.parse(payload);

  const project = await prisma.project.findFirst({
    where: { id, agentId: agent.tenantId }
  });

  if (!project) {
    throw new Error('Project not found');
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      status: data.newStatus,
      currentPhase: data.newPhase ?? project.currentPhase,
      updatedAt: data.effectiveDate ? new Date(data.effectiveDate) : undefined
    }
  });

  await recordProjectChange(agent, id, 'PROJECT', id, 'STATUS_CHANGED', {
    fromStatus: project.status,
    toStatus: data.newStatus,
    reason: data.reason,
    effectiveDate: data.effectiveDate
  });

  return updated;
}
