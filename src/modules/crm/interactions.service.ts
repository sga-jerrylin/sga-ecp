import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createInteractionSchema,
  listInteractionQuerySchema
} from './interactions.schemas.js';

export async function createInteraction(agent: AgentContext, payload: unknown) {
  const data = createInteractionSchema.parse(payload);

  const interaction = await prisma.crmInteraction.create({
    data: {
      agentId: agent.tenantId,
      opportunityId: data.opportunityId,
      customerId: data.customerId,
      interactionType: data.interactionType,
      title: data.title,
      startedAt: new Date(data.startedAt),
      endedAt: data.endedAt ? new Date(data.endedAt) : undefined,
      summary: data.summary,
      transcript: data.transcript,
      attachments: data.attachments ?? [],
      authorAgentId: data.authorAgentId
    }
  });

  if (interaction.opportunityId) {
    await prisma.crmOpportunity.updateMany({
      where: {
        id: interaction.opportunityId,
        agentId: agent.tenantId
      },
      data: {
        lastInteractionId: interaction.id,
        updatedAt: new Date()
      }
    });
  }

  return interaction;
}

export async function listInteractions(agent: AgentContext, query: unknown) {
  const filters = listInteractionQuerySchema.parse(query);

  return prisma.crmInteraction.findMany({
    where: {
      agentId: agent.tenantId,
      ...(filters.opportunityId ? { opportunityId: filters.opportunityId } : {}),
      ...(filters.customerId ? { customerId: filters.customerId } : {})
    },
    orderBy: { startedAt: 'desc' }
  });
}
