import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { createStageSchema, updateStageSchema } from './stages.schemas.js';

export async function createStage(agent: AgentContext, payload: unknown) {
  const data = createStageSchema.parse(payload);

  return prisma.crmStageDefinition.create({
    data: {
      agentId: agent.tenantId,
      name: data.name,
      code: data.code,
      orderIndex: data.orderIndex ?? 0,
      defaultProbability:
        typeof data.defaultProbability === 'number'
          ? new Prisma.Decimal(data.defaultProbability)
          : undefined,
      isWonStage: data.isWonStage ?? false,
      isLostStage: data.isLostStage ?? false
    }
  });
}

export async function listStages(agent: AgentContext) {
  return prisma.crmStageDefinition.findMany({
    where: {
      agentId: agent.tenantId
    },
    orderBy: { orderIndex: 'asc' }
  });
}

export async function updateStage(agent: AgentContext, id: string, payload: unknown) {
  const data = updateStageSchema.parse(payload);

  const existing = await prisma.crmStageDefinition.findFirst({
    where: { id, agentId: agent.tenantId }
  });

  if (!existing) {
    throw new Error('Stage not found');
  }

  return prisma.crmStageDefinition.update({
    where: { id },
    data: {
      ...data,
      defaultProbability:
        typeof data.defaultProbability === 'number'
          ? new Prisma.Decimal(data.defaultProbability)
          : existing.defaultProbability
    }
  });
}
