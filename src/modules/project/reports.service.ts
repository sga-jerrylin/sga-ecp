import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { projectReportQuerySchema, resourceReportQuerySchema } from './reports.schemas.js';

export async function getProjectFinanceReport(agent: AgentContext, payload: unknown) {
  const query = projectReportQuerySchema.parse(payload);

  const projects = await prisma.project.findMany({
    where: {
      agentId: agent.tenantId,
      ...(query.projectId ? { id: query.projectId } : {}),
      ...(query.from || query.to
        ? {
            createdAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {})
            }
          }
        : {})
    },
    include: {
      financeSummary: true,
      revenues: true,
      costs: true,
      allocations: true
    }
  });

  return projects.map((project) => {
    const revenueTotal = project.revenues.reduce(
      (acc, item) => acc + item.amount.toNumber(),
      0
    );
    const costTotal =
      project.costs.reduce((acc, item) => acc + item.amount.toNumber(), 0) +
      project.allocations.reduce((acc, item) => acc + item.allocatedAmount.toNumber(), 0);
    const profit = revenueTotal - costTotal;
    const budgetVariance = project.budgetAmount
      ? project.budgetAmount.toNumber() - costTotal
      : undefined;

    return {
      projectId: project.id,
      projectName: project.name,
      status: project.status,
      revenueTotal,
      costTotal,
      profit,
      budgetAmount: project.budgetAmount?.toNumber() ?? null,
      budgetVariance,
      summary: project.financeSummary
        ? {
            totalRevenue: project.financeSummary.totalRevenue.toNumber(),
            totalCost: project.financeSummary.totalCost.toNumber(),
            profit: project.financeSummary.profit.toNumber(),
            budgetVariance: project.financeSummary.budgetVariance?.toNumber() ?? null
          }
        : null
    };
  });
}

export async function getTaskProgressReport(agent: AgentContext, payload: unknown) {
  const query = projectReportQuerySchema.parse(payload);

  const tasks = await prisma.projectTask.groupBy({
    by: ['projectId', 'status'],
    where: {
      project: {
        agentId: agent.tenantId,
        ...(query.projectId ? { id: query.projectId } : {})
      },
      ...(query.from || query.to
        ? {
            createdAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {})
            }
          }
        : {})
    },
    _count: { _all: true }
  });

  const projectIds = Array.from(new Set(tasks.map((item) => item.projectId)));
  const projectMap = new Map<string, { name: string }>();
  if (projectIds.length) {
    const projectList = await prisma.project.findMany({
      where: { id: { in: projectIds } },
      select: { id: true, name: true }
    });
    projectList.forEach((p) => projectMap.set(p.id, { name: p.name }));
  }

  const grouped: Record<
    string,
    {
      projectId: string;
      projectName: string | undefined;
      totals: Record<string, number>;
    }
  > = {};

  for (const row of tasks) {
    const key = row.projectId ?? 'unknown';
    if (!grouped[key]) {
      grouped[key] = {
        projectId: row.projectId ?? 'unknown',
        projectName: row.projectId ? projectMap.get(row.projectId)?.name : undefined,
        totals: {}
      };
    }
    grouped[key].totals[row.status] = row._count._all;
  }

  return Object.values(grouped);
}

export async function getResourceUtilizationReport(agent: AgentContext, payload: unknown) {
  const query = resourceReportQuerySchema.parse(payload);

  const tasks = await prisma.projectTask.findMany({
    where: {
      project: {
        agentId: agent.tenantId
      },
      assigneeAgentId: query.assigneeAgentId ?? undefined,
      updatedAt: query.from || query.to
        ? {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {})
          }
        : undefined
    },
    select: {
      assigneeAgentId: true,
      status: true,
      estimatedEffort: true,
      actualEffort: true,
      projectId: true
    }
  });

  const grouped = tasks.reduce<Record<string, { estimated: number; actual: number; counts: Record<string, number> }>>(
    (acc, task) => {
      const key = task.assigneeAgentId ?? 'unassigned';
      if (!acc[key]) {
        acc[key] = { estimated: 0, actual: 0, counts: {} };
      }
      acc[key].estimated += task.estimatedEffort?.toNumber() ?? 0;
      acc[key].actual += task.actualEffort?.toNumber() ?? 0;
      acc[key].counts[task.status] = (acc[key].counts[task.status] ?? 0) + 1;
      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(([agentId, info]) => ({
    assigneeAgentId: agentId === 'unassigned' ? null : agentId,
    estimatedEffort: info.estimated,
    actualEffort: info.actual,
    statusBreakdown: info.counts
  }));
}

export async function getOverdueRiskReport(agent: AgentContext, payload: unknown) {
  const query = projectReportQuerySchema.parse(payload);

  const now = new Date();
  const tasks = await prisma.projectTask.findMany({
    where: {
      project: {
        agentId: agent.tenantId,
        ...(query.projectId ? { id: query.projectId } : {})
      },
      dueDate: {
        lte: query.to ? new Date(query.to) : now
      },
      status: {
        notIn: ['COMPLETED', 'CANCELLED']
      }
    },
    select: {
      id: true,
      name: true,
      projectId: true,
      dueDate: true,
      status: true,
      priority: true,
      assigneeAgentId: true
    },
    orderBy: { dueDate: 'asc' }
  });

  return tasks.map((task) => ({
    taskId: task.id,
    projectId: task.projectId,
    taskName: task.name,
    dueDate: task.dueDate,
    status: task.status,
    priority: task.priority,
    assigneeAgentId: task.assigneeAgentId,
    daysOverdue: task.dueDate ? Math.ceil((now.getTime() - task.dueDate.getTime()) / 86400000) : 0
  }));
}
