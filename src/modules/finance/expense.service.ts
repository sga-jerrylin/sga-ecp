import { randomUUID } from 'node:crypto';

import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { CreateExpenseInput } from './expense.schemas.js';

export async function createExpense(agent: AgentContext, payload: CreateExpenseInput) {
  const amount = new Prisma.Decimal(payload.amount);
  const taxAmount = payload.taxAmount ? new Prisma.Decimal(payload.taxAmount) : undefined;
  const netAmount = taxAmount ? amount.minus(taxAmount) : amount;

  const [expense, ledger] = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const createdExpense = await tx.financeExpense.create({
      data: {
        agentId: agent.tenantId,
        projectId: payload.projectId,
        supplier: payload.supplier,
        memo: payload.memo,
        amount,
        currency: payload.currency,
        expenseDate: new Date(payload.expenseDate),
        paymentMethod: payload.paymentMethod,
        invoiceId: payload.invoiceId,
        taxAmount,
        taxRate: payload.taxRate ? new Prisma.Decimal(payload.taxRate) : undefined,
        equityTemplateId: payload.equityTemplateId,
        allocationStrategyId: payload.allocationStrategyId
      }
    });

    const ledgerEntry = await tx.financeLedgerWide.create({
      data: {
        agentId: agent.tenantId,
        recordType: 'EXPENSE',
        status: 'DRAFT',
        version: 1,
        createdByAgent: agent.tenantId,
        modifiedByAgent: agent.tenantId,
        originRequestId: randomUUID(),
        sessionId: payload.invoiceId,
        projectId: payload.projectId,
        grossAmount: amount,
        netAmount: netAmount,
        taxAmount,
        currency: payload.currency,
        baseCurrency: payload.currency,
        amountInBase: amount,
        labels: payload.labels ?? [],
        attachmentIds: payload.attachments ?? [],
        expenseId: createdExpense.id
      }
    });

    await tx.financeExpense.update({
      where: { id: createdExpense.id },
      data: { ledgerEntryId: ledgerEntry.id }
    });

    return [createdExpense, ledgerEntry] as const;
  });

  return { ...expense, ledgerEntry: ledger };
}

export async function listExpenses(agent: AgentContext, options: { projectId?: string }) {
  const expenses = await prisma.financeExpense.findMany({
    where: {
      agentId: agent.tenantId,
      projectId: options.projectId
    },
    orderBy: { createdAt: 'desc' }
  });

  const ledgerEntries = await prisma.financeLedgerWide.findMany({
    where: {
      agentId: agent.tenantId,
      expenseId: { in: expenses.map((item) => item.id) }
    }
  });

  const ledgerMap = new Map(ledgerEntries.map((entry) => [entry.expenseId, entry]));
  return expenses.map((expense) => ({
    ...expense,
    ledgerEntry: ledgerMap.get(expense.id) ?? null
  }));
}
