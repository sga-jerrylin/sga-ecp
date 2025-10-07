import { randomUUID } from 'node:crypto';

import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { CreateIncomeInput } from './income.schemas.js';

export async function createIncome(agent: AgentContext, payload: CreateIncomeInput) {
  const amount = new Prisma.Decimal(payload.amount);
  const baseAmount = payload.fxRate
    ? amount.mul(new Prisma.Decimal(payload.fxRate))
    : amount;

  const [income, ledger] = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const createdIncome = await tx.financeIncome.create({
      data: {
        agentId: agent.tenantId,
        projectId: payload.projectId,
        sourceParty: payload.sourceParty,
        memo: payload.memo,
        amount,
        currency: payload.currency,
        receivedDate: new Date(payload.receivedDate),
        fxRate: payload.fxRate ? new Prisma.Decimal(payload.fxRate) : undefined,
        baseAmount,
        bankTransactionId: payload.bankTransactionId,
        equityTemplateId: payload.equityTemplateId,
        allocationStrategyId: payload.allocationStrategyId
      }
    });

    const ledgerEntry = await tx.financeLedgerWide.create({
      data: {
        agentId: agent.tenantId,
        recordType: 'INCOME',
        status: 'DRAFT',
        version: 1,
        createdByAgent: agent.tenantId,
        modifiedByAgent: agent.tenantId,
        originRequestId: randomUUID(),
        sessionId: payload.bankTransactionId,
        projectId: payload.projectId,
        grossAmount: amount,
        netAmount: amount,
        currency: payload.currency,
        baseCurrency: payload.currency,
        amountInBase: baseAmount,
        labels: payload.labels ?? [],
        attachmentIds: payload.attachments ?? [],
        incomeId: createdIncome.id
      }
    });

    await tx.financeIncome.update({
      where: { id: createdIncome.id },
      data: { ledgerEntryId: ledgerEntry.id }
    });

    return [createdIncome, ledgerEntry] as const;
  });

  return { ...income, ledgerEntry: ledger };
}

export async function listIncome(agent: AgentContext, options: { projectId?: string }) {
  const incomes = await prisma.financeIncome.findMany({
    where: {
      agentId: agent.tenantId,
      projectId: options.projectId
    },
    orderBy: { createdAt: 'desc' }
  });

  const ledgerEntries = await prisma.financeLedgerWide.findMany({
    where: {
      agentId: agent.tenantId,
      incomeId: { in: incomes.map((item) => item.id) }
    }
  });

  const ledgerMap = new Map(ledgerEntries.map((entry) => [entry.incomeId, entry]));
  return incomes.map((income) => ({
    ...income,
    ledgerEntry: ledgerMap.get(income.id) ?? null
  }));
}
