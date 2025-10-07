import { randomUUID } from 'node:crypto';

import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  ApplyAllocationInput,
  CreateAllocationRuleInput
} from './allocation.schemas.js';

export async function createAllocationRule(agent: AgentContext, payload: CreateAllocationRuleInput) {
  return prisma.allocationRule.create({
    data: {
      agentId: agent.tenantId,
      name: payload.name,
      strategy: payload.strategy,
      config: payload.config,
      isDefault: payload.isDefault ?? false
    }
  });
}

export async function listAllocationRules(agent: AgentContext) {
  return prisma.allocationRule.findMany({
    where: { agentId: agent.tenantId },
    orderBy: { createdAt: 'desc' }
  });
}

export async function applyAllocation(agent: AgentContext, payload: ApplyAllocationInput) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const ledger = await tx.financeLedgerWide.findFirst({
      where: {
        id: payload.ledgerEntryId,
        agentId: agent.tenantId
      }
    });

    if (!ledger) {
      throw new Error('Ledger entry not found');
    }

    const rule = await tx.allocationRule.findFirst({
      where: {
        id: payload.ruleId,
        agentId: agent.tenantId
      }
    });

    if (!rule) {
      throw new Error('Allocation rule not found');
    }

    const batchId = randomUUID();
    const ratio = payload.ratioOverride
      ? new Prisma.Decimal(payload.ratioOverride)
      : undefined;

    await tx.financeLedgerWide.update({
      where: { id: ledger.id },
      data: {
        allocationStrategy: rule.strategy,
        allocationBatchId: batchId,
        allocationRatio: ratio,
        modifiedByAgent: agent.tenantId
      }
    });

    const application = await tx.allocationApplication.create({
      data: {
        ruleId: rule.id,
        batchId,
        ledgerId: ledger.id,
        note: payload.note ?? undefined
      }
    });

    return application;
  });
}
