import { prisma } from '../../../infra/prisma.js';
import { AgentContext } from '../../../plugins/agent-auth.js';

type ChangeEntity =
  | 'PROJECT'
  | 'TASK'
  | 'CONTRACT'
  | 'MILESTONE'
  | 'DOCUMENT'
  | 'FINANCE'
  | 'NOTIFICATION';

type ChangeAction =
  | 'CREATED'
  | 'UPDATED'
  | 'DELETED'
  | 'STATUS_CHANGED'
  | 'APPROVED'
  | 'REJECTED';

export async function recordProjectChange(
  agent: AgentContext,
  projectId: string,
  entityType: ChangeEntity,
  entityId: string,
  action: ChangeAction,
  payload: unknown
) {
  await prisma.projectChangeLog.create({
    data: {
      projectId,
      entityType,
      entityId,
      action,
      actorAgentId: agent.tenantId,
      payload: payload ? JSON.parse(JSON.stringify(payload)) : undefined
    }
  });
}

export async function listProjectChanges(
  agent: AgentContext,
  projectId: string,
  options?: { entityType?: ChangeEntity; entityId?: string }
) {
  return prisma.projectChangeLog.findMany({
    where: {
      projectId,
      project: { agentId: agent.tenantId },
      ...(options?.entityType ? { entityType: options.entityType } : {}),
      ...(options?.entityId ? { entityId: options.entityId } : {})
    },
    orderBy: { createdAt: 'desc' },
    take: 200
  });
}
