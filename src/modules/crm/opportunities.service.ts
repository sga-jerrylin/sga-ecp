import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createOpportunitySchema,
  listOpportunitiesQuerySchema,
  updateOpportunitySchema
} from './opportunities.schemas.js';

export async function createOpportunity(agent: AgentContext, payload: unknown) {
  const data = createOpportunitySchema.parse(payload);

  const opportunity = await prisma.crmOpportunity.create({
    data: {
      agentId: agent.tenantId,
      customerId: data.customerId,
      title: data.title,
      description: data.description,
      stageCode: data.stageCode,
      stageDefinitionId: data.stageDefinitionId,
      stageEnteredAt: new Date(),
      probability: typeof data.probability === 'number' ? new Prisma.Decimal(data.probability) : undefined,
      estimatedAmount:
        typeof data.estimatedAmount === 'number' ? new Prisma.Decimal(data.estimatedAmount) : undefined,
      estimatedCloseDate: data.estimatedCloseDate ? new Date(data.estimatedCloseDate) : undefined,
      status: data.status ?? 'active',
      ownerAgentId: data.ownerAgentId
    }
  });

  return opportunity;
}

export async function listOpportunities(agent: AgentContext, query: unknown) {
  const filters = listOpportunitiesQuerySchema.parse(query);

  const opportunities = await prisma.crmOpportunity.findMany({
    where: {
      agentId: agent.tenantId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.customerId ? { customerId: filters.customerId } : {})
    },
    orderBy: { updatedAt: 'desc' }
  });

  if (opportunities.length === 0) {
    return [];
  }

  const customerIds = Array.from(new Set(opportunities.map((item) => item.customerId)));
  const stageDefinitionIds = opportunities
    .map((item) => item.stageDefinitionId)
    .filter((id): id is string => Boolean(id));

  const [customers, stageDefinitions] = await Promise.all([
    prisma.crmCustomer.findMany({
      where: {
        agentId: agent.tenantId,
        id: { in: customerIds }
      },
      select: { id: true, customerName: true, companyName: true }
    }),
    stageDefinitionIds.length
      ? prisma.crmStageDefinition.findMany({
          where: {
            agentId: agent.tenantId,
            id: { in: stageDefinitionIds }
          },
          select: { id: true, name: true, code: true, defaultProbability: true }
        })
      : []
  ]);

  const customerMap = new Map(customers.map((customer) => [customer.id, customer]));
  const stageMap = new Map(stageDefinitions.map((stage) => [stage.id, stage]));

  return opportunities.map((opportunity) => ({
    ...opportunity,
    customer: customerMap.get(opportunity.customerId) ?? null,
    stageDefinition: opportunity.stageDefinitionId
      ? stageMap.get(opportunity.stageDefinitionId) ?? null
      : null
  }));
}

export async function updateOpportunity(
  agent: AgentContext,
  id: string,
  payload: unknown
) {
  const data = updateOpportunitySchema.parse(payload);

  const existing = await prisma.crmOpportunity.findFirst({
    where: { id, agentId: agent.tenantId }
  });

  if (!existing) {
    throw new Error('Opportunity not found');
  }

  let stageEnteredAt: Date | undefined;

  if (data.stageCode && data.stageCode !== existing.stageCode) {
    stageEnteredAt = new Date();
  }

  return prisma.crmOpportunity.update({
    where: { id },
    data: {
      ...data,
      probability:
        typeof data.probability === 'number' ? new Prisma.Decimal(data.probability) : existing.probability,
      estimatedAmount:
        typeof data.estimatedAmount === 'number'
          ? new Prisma.Decimal(data.estimatedAmount)
          : existing.estimatedAmount,
      estimatedCloseDate: data.estimatedCloseDate
        ? new Date(data.estimatedCloseDate)
        : existing.estimatedCloseDate,
      stageEnteredAt: stageEnteredAt ?? existing.stageEnteredAt
    }
  });
}
