import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  applyEquityTemplateSchema,
  createEquityEntitySchema,
  createEquityTemplateSchema,
  settlementTransitionSchema
} from './equity.schemas.js';

export async function createEquityEntity(agent: AgentContext, payload: unknown) {
  const data = createEquityEntitySchema.parse(payload);
  return prisma.equityEntity.create({
    data: {
      agentId: agent.tenantId,
      name: data.name,
      type: data.type,
      contact: data.contact,
      payoutAccount: data.payoutAccount
    }
  });
}

export async function listEquityEntities(agent: AgentContext) {
  return prisma.equityEntity.findMany({
    where: { agentId: agent.tenantId },
    orderBy: { createdAt: 'desc' }
  });
}

export async function createEquityTemplate(agent: AgentContext, payload: unknown) {
  const data = createEquityTemplateSchema.parse(payload);
  const totalShare = data.lines.reduce((acc, line) => acc + line.shareRatio, 0);

  if (totalShare > 1.0001) {
    throw new Error('Share ratio total cannot exceed 1');
  }

  const template = await prisma.equityTemplate.create({
    data: {
      agentId: agent.tenantId,
      name: data.name,
      description: data.description
    }
  });

  await prisma.$transaction(
    data.lines.map((line) =>
      prisma.equityTemplateLine.create({
        data: {
          templateId: template.id,
          equityEntityId: line.equityEntityId,
          role: line.role,
          shareRatio: new Prisma.Decimal(line.shareRatio)
        }
      })
    )
  );

  const lines = await prisma.equityTemplateLine.findMany({
    where: { templateId: template.id },
    orderBy: { createdAt: 'asc' }
  });

  return { ...template, lines };
}

export async function listEquityTemplates(agent: AgentContext) {
  const templates = await prisma.equityTemplate.findMany({
    where: { agentId: agent.tenantId },
    orderBy: { createdAt: 'desc' }
  });

  const templateIds = templates.map((template) => template.id);
  const lines = templateIds.length
    ? await prisma.equityTemplateLine.findMany({
        where: { templateId: { in: templateIds } },
        orderBy: { createdAt: 'asc' }
      })
    : [];

  const lineMap = lines.reduce<Record<string, typeof lines>>((acc, line) => {
    acc[line.templateId] = acc[line.templateId] ?? [];
    acc[line.templateId].push(line);
    return acc;
  }, {});

  return templates.map((template) => ({
    ...template,
    lines: lineMap[template.id] ?? []
  }));
}

export async function applyEquityTemplate(agent: AgentContext, payload: unknown) {
  const data = applyEquityTemplateSchema.parse(payload);

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const ledger = await tx.financeLedgerWide.findFirst({
      where: {
        id: data.ledgerEntryId,
        agentId: agent.tenantId
      }
    });

    if (!ledger) {
      throw new Error('Ledger entry not found');
    }

    const template = await tx.equityTemplate.findFirst({
      where: {
        id: data.templateId,
        agentId: agent.tenantId
      }
    });

    if (!template) {
      throw new Error('Equity template not found');
    }

    const baseAmount =
      ledger.netAmount ??
      ledger.grossAmount ??
      undefined;

    if (!baseAmount) {
      throw new Error('Ledger entry missing amount to allocate');
    }

    const templateLines = await tx.equityTemplateLine.findMany({
      where: { templateId: template.id }
    });

    if (templateLines.length === 0) {
      throw new Error('Equity template has no lines');
    }

    await tx.financeLedgerWide.update({
      where: { id: ledger.id },
      data: {
        equityTemplateId: template.id,
        modifiedByAgent: agent.tenantId
      }
    });

    const entityIds = templateLines.map((line) => line.equityEntityId);
    const entities = await tx.equityEntity.findMany({
      where: { id: { in: entityIds } }
    });
    const entityMap = new Map(entities.map((entity) => [entity.id, entity]));

    const settlements = await Promise.all(
      templateLines.map((line) =>
        tx.equitySettlement.create({
          data: {
            agentId: agent.tenantId,
            ledgerEntryId: ledger.id,
            equityEntityId: line.equityEntityId,
            amount: new Prisma.Decimal(line.shareRatio).mul(baseAmount),
            currency: ledger.currency,
            status: 'PENDING'
          }
        })
      )
    );

    return settlements.map((settlement) => ({
      ...settlement,
      equityEntity: entityMap.get(settlement.equityEntityId) ?? null
    }));
  });
}

export async function listEquitySettlements(agent: AgentContext, status?: string) {
  const where: Prisma.EquitySettlementWhereInput = {
    agentId: agent.tenantId
  };

  if (status) {
    where.status = status as any;
  }

  const settlements = await prisma.equitySettlement.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });

  const entityIds = settlements.map((item) => item.equityEntityId);
  const entities = entityIds.length
    ? await prisma.equityEntity.findMany({
        where: { id: { in: entityIds } }
      })
    : [];

  const entityMap = new Map(entities.map((entity) => [entity.id, entity]));

  return settlements.map((settlement) => ({
    ...settlement,
    equityEntity: entityMap.get(settlement.equityEntityId) ?? null
  }));
}

export async function transitionSettlement(agent: AgentContext, id: string, payload: unknown) {
  const data = settlementTransitionSchema.parse(payload);
  return prisma.equitySettlement.update({
    where: {
      id,
      agentId: agent.tenantId
    },
    data: {
      status: data.action === 'confirm' ? 'CONFIRMED' : 'REJECTED',
      notes: data.notes
    }
  });
}
