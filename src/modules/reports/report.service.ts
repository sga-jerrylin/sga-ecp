import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { decimalToNumber } from '../../utils/decimal.js';
import { BaseReportQuery } from './report.schemas.js';

function buildDateFilter(query: BaseReportQuery): Prisma.FinanceLedgerWideWhereInput {
  const where: Prisma.FinanceLedgerWideWhereInput = {};

  const createdAt: Prisma.DateTimeFilter = {};
  if (query.startDate) {
    createdAt.gte = new Date(query.startDate);
  }
  if (query.endDate) {
    createdAt.lte = new Date(query.endDate);
  }
  if (Object.keys(createdAt).length > 0) {
    where.createdAt = createdAt;
  }

  if (query.projectId) {
    where.projectId = query.projectId;
  }

  return where;
}

export async function getIncomeExpenseSummary(agent: AgentContext, query: BaseReportQuery) {
  const where: Prisma.FinanceLedgerWideWhereInput = {
    ...buildDateFilter(query),
    agentId: agent.tenantId
  };

  const groups = await prisma.financeLedgerWide.groupBy({
    by: ['recordType'],
    where,
    _sum: {
      grossAmount: true,
      netAmount: true
    }
  });

  return groups.map((group) => ({
    recordType: group.recordType,
    grossAmount: decimalToNumber(group._sum.grossAmount),
    netAmount: decimalToNumber(group._sum.netAmount)
  }));
}

export async function getProjectProfit(agent: AgentContext, query: BaseReportQuery) {
  const where: Prisma.FinanceLedgerWideWhereInput = {
    ...buildDateFilter(query),
    agentId: agent.tenantId
  };

  const groups = await prisma.financeLedgerWide.groupBy({
    by: ['projectId', 'recordType'],
    where,
    _sum: {
      netAmount: true
    }
  });

  const projectIds = groups
    .map((group) => group.projectId)
    .filter((id): id is string => Boolean(id));

  const projects = projectIds.length
    ? await prisma.project.findMany({
        where: { id: { in: projectIds } },
        select: { id: true, name: true }
      })
    : [];

  const projectMap = new Map(projects.map((p) => [p.id, p.name]));

  const results: Record<
    string,
    {
      projectId: string;
      projectName: string | undefined;
      income: number;
      expense: number;
      profit: number;
    }
  > = {};

  for (const group of groups) {
    if (!group.projectId) {
      continue;
    }

    const key = group.projectId;
    if (!results[key]) {
      results[key] = {
        projectId: key,
        projectName: projectMap.get(key),
        income: 0,
        expense: 0,
        profit: 0
      };
    }

    const amount = decimalToNumber(group._sum.netAmount) ?? 0;
    if (group.recordType === 'INCOME') {
      results[key].income += amount;
    } else if (group.recordType === 'EXPENSE') {
      results[key].expense += amount;
    }
    results[key].profit = results[key].income - results[key].expense;
  }

  return Object.values(results);
}

export async function getEquityDistribution(agent: AgentContext, query: BaseReportQuery) {
  const where: Prisma.EquitySettlementWhereInput = {
    agentId: agent.tenantId
  };

  if (query.startDate || query.endDate) {
    where.createdAt = {};
    if (query.startDate) {
      where.createdAt.gte = new Date(query.startDate);
    }
    if (query.endDate) {
      where.createdAt.lte = new Date(query.endDate);
    }
  }

  const settlements = await prisma.equitySettlement.groupBy({
    by: ['equityEntityId', 'status'],
    where,
    _sum: {
      amount: true
    }
  });

  const entityIds = settlements
    .map((item) => item.equityEntityId)
    .filter((id): id is string => Boolean(id));

  const entities = entityIds.length
    ? await prisma.equityEntity.findMany({
        where: { id: { in: entityIds } },
        select: { id: true, name: true, type: true }
      })
    : [];

  const entityMap = new Map(entities.map((entity) => [entity.id, entity]));

  const results: Record<
    string,
    {
      equityEntityId: string;
      name: string | undefined;
      type: string | undefined;
      totalAmount: number;
      confirmedAmount: number;
      pendingAmount: number;
    }
  > = {};

  for (const settlement of settlements) {
    if (!settlement.equityEntityId) {
      continue;
    }
    const key = settlement.equityEntityId;
    if (!results[key]) {
      const entity = entityMap.get(key);
      results[key] = {
        equityEntityId: key,
        name: entity?.name,
        type: entity?.type,
        totalAmount: 0,
        confirmedAmount: 0,
        pendingAmount: 0
      };
    }
    const amount = decimalToNumber(settlement._sum.amount) ?? 0;
    results[key].totalAmount += amount;
    if (settlement.status === 'CONFIRMED') {
      results[key].confirmedAmount += amount;
    } else if (settlement.status === 'PENDING') {
      results[key].pendingAmount += amount;
    }
  }

  return Object.values(results);
}

export async function getAccountBreakdown(agent: AgentContext, query: BaseReportQuery) {
  const where: Prisma.FinanceLedgerWideWhereInput = {
    ...buildDateFilter(query),
    agentId: agent.tenantId
  };

  const groups = await prisma.financeLedgerWide.groupBy({
    by: ['debitAccountId', 'creditAccountId'],
    where,
    _sum: {
      grossAmount: true
    }
  });

  return groups.map((group) => ({
    debitAccountId: group.debitAccountId,
    creditAccountId: group.creditAccountId,
    amount: decimalToNumber(group._sum.grossAmount)
  }));
}

export async function getCashflowTrend(agent: AgentContext, query: BaseReportQuery) {
  const where: Prisma.FinanceLedgerWideWhereInput = {
    ...buildDateFilter(query),
    agentId: agent.tenantId
  };

  const entries = await prisma.financeLedgerWide.findMany({
    where,
    select: {
      id: true,
      createdAt: true,
      recordType: true,
      netAmount: true
    }
  });

  const series = new Map<
    string,
    {
      period: string;
      income: number;
      expense: number;
      net: number;
    }
  >();

  for (const entry of entries) {
    const date = entry.createdAt ?? new Date();
    const periodKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    if (!series.has(periodKey)) {
      series.set(periodKey, {
        period: periodKey,
        income: 0,
        expense: 0,
        net: 0
      });
    }
    const row = series.get(periodKey)!;
    const amount = entry.netAmount?.toNumber() ?? 0;
    if (entry.recordType === 'INCOME') {
      row.income += amount;
    } else if (entry.recordType === 'EXPENSE') {
      row.expense += amount;
    }
    row.net = row.income - row.expense;
  }

  return Array.from(series.values()).sort((a, b) => (a.period < b.period ? -1 : 1));
}
