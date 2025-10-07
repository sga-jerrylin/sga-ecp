import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createProjectAllocationSchema,
  createProjectCostSchema,
  createProjectRevenueSchema,
  updateProjectAllocationSchema,
  updateProjectCostSchema,
  updateProjectRevenueSchema
} from './finance.schemas.js';
import { recordProjectChange } from './shared/change-log.service.js';

async function ensureProject(agent: AgentContext, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, agentId: agent.tenantId }
  });
  if (!project) {
    throw new Error('Project not found');
  }
  return project;
}

export async function createProjectRevenue(agent: AgentContext, payload: unknown) {
  const data = createProjectRevenueSchema.parse(payload);
  await ensureProject(agent, data.projectId);

  const revenue = await prisma.projectRevenue.create({
    data: {
      projectId: data.projectId,
      milestoneId: data.milestoneId,
      amount: new Prisma.Decimal(data.amount),
      currency: data.currency ?? 'USD',
      invoiceId: data.invoiceId,
      status: data.status ?? 'PENDING',
      expectedDate: data.expectedDate ? new Date(data.expectedDate) : undefined,
      actualDate: data.actualDate ? new Date(data.actualDate) : undefined
    }
  });

  await recordProjectChange(agent, data.projectId, 'FINANCE', revenue.id, 'CREATED', revenue);

  return revenue;
}

export async function updateProjectRevenue(agent: AgentContext, id: string, payload: unknown) {
  const data = updateProjectRevenueSchema.parse(payload);

  const revenue = await prisma.projectRevenue.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });
  if (!revenue) {
    throw new Error('Revenue record not found');
  }

  const updated = await prisma.projectRevenue.update({
    where: { id },
    data: {
      ...data,
      amount:
        typeof data.amount === 'number' ? new Prisma.Decimal(data.amount) : revenue.amount,
      expectedDate: data.expectedDate ? new Date(data.expectedDate) : revenue.expectedDate,
      actualDate: data.actualDate ? new Date(data.actualDate) : revenue.actualDate
    }
  });

  await recordProjectChange(agent, revenue.projectId, 'FINANCE', id, 'UPDATED', payload);

  return updated;
}

export async function createProjectCost(agent: AgentContext, payload: unknown) {
  const data = createProjectCostSchema.parse(payload);
  await ensureProject(agent, data.projectId);

  const cost = await prisma.projectCost.create({
    data: {
      projectId: data.projectId,
      costType: data.costType,
      amount: new Prisma.Decimal(data.amount),
      currency: data.currency ?? 'USD',
      incurredDate: data.incurredDate ? new Date(data.incurredDate) : undefined,
      relatedTaskId: data.relatedTaskId,
      description: data.description
    }
  });

  await recordProjectChange(agent, data.projectId, 'FINANCE', cost.id, 'CREATED', cost);

  return cost;
}

export async function updateProjectCost(agent: AgentContext, id: string, payload: unknown) {
  const data = updateProjectCostSchema.parse(payload);

  const cost = await prisma.projectCost.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!cost) {
    throw new Error('Cost record not found');
  }

  const updated = await prisma.projectCost.update({
    where: { id },
    data: {
      ...data,
      amount: typeof data.amount === 'number' ? new Prisma.Decimal(data.amount) : cost.amount,
      incurredDate: data.incurredDate ? new Date(data.incurredDate) : cost.incurredDate
    }
  });

  await recordProjectChange(agent, cost.projectId, 'FINANCE', id, 'UPDATED', payload);

  return updated;
}

export async function createProjectAllocation(agent: AgentContext, payload: unknown) {
  const data = createProjectAllocationSchema.parse(payload);
  await ensureProject(agent, data.projectId);

  const allocation = await prisma.projectAllocation.create({
    data: {
      projectId: data.projectId,
      costType: data.costType,
      baseEntity: data.baseEntity,
      allocatedAmount: new Prisma.Decimal(data.allocatedAmount),
      allocationDate: data.allocationDate ? new Date(data.allocationDate) : undefined,
      remarks: data.remarks
    }
  });

  await recordProjectChange(agent, data.projectId, 'FINANCE', allocation.id, 'CREATED', allocation);

  return allocation;
}

export async function updateProjectAllocation(agent: AgentContext, id: string, payload: unknown) {
  const data = updateProjectAllocationSchema.parse(payload);

  const allocation = await prisma.projectAllocation.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });
  if (!allocation) {
    throw new Error('Allocation record not found');
  }

  const updated = await prisma.projectAllocation.update({
    where: { id },
    data: {
      ...data,
      allocatedAmount:
        typeof data.allocatedAmount === 'number'
          ? new Prisma.Decimal(data.allocatedAmount)
          : allocation.allocatedAmount,
      allocationDate: data.allocationDate ? new Date(data.allocationDate) : allocation.allocationDate
    }
  });

  await recordProjectChange(agent, allocation.projectId, 'FINANCE', id, 'UPDATED', payload);

  return updated;
}

export async function getProjectFinanceSummary(agent: AgentContext, projectId: string) {
  await ensureProject(agent, projectId);

  const summary = await prisma.projectFinanceSummary.findFirst({
    where: { projectId }
  });

  return summary ?? {
    projectId,
    totalRevenue: new Prisma.Decimal(0),
    totalCost: new Prisma.Decimal(0),
    profit: new Prisma.Decimal(0),
    budgetVariance: new Prisma.Decimal(0),
    updatedAt: new Date()
  };
}

export async function refreshProjectFinanceSummary(agent: AgentContext, projectId: string) {
  const project = await ensureProject(agent, projectId);

  const [revenueAgg, costAgg, allocationAgg] = await Promise.all([
    prisma.projectRevenue.aggregate({
      where: { projectId },
      _sum: { amount: true }
    }),
    prisma.projectCost.aggregate({
      where: { projectId },
      _sum: { amount: true }
    }),
    prisma.projectAllocation.aggregate({
      where: { projectId },
      _sum: { allocatedAmount: true }
    })
  ]);

  const totalRevenue = revenueAgg._sum.amount ?? new Prisma.Decimal(0);
  const totalCostRaw = costAgg._sum.amount ?? new Prisma.Decimal(0);
  const allocationAmount = allocationAgg._sum.allocatedAmount ?? new Prisma.Decimal(0);
  const totalCost = totalCostRaw.plus(allocationAmount);
  const profit = totalRevenue.minus(totalCost);
  const budgetVariance = project.budgetAmount
    ? project.budgetAmount.minus(totalCost)
    : new Prisma.Decimal(0);

  const summary = await prisma.projectFinanceSummary.upsert({
    where: { projectId },
    update: {
      totalRevenue,
      totalCost,
      profit,
      budgetVariance,
      updatedAt: new Date()
    },
    create: {
      projectId,
      totalRevenue,
      totalCost,
      profit,
      budgetVariance,
      updatedAt: new Date()
    }
  });

  await recordProjectChange(agent, projectId, 'FINANCE', projectId, 'UPDATED', summary);

  return summary;
}
