import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createNotificationRuleSchema,
  triggerNotificationSchema,
  updateNotificationRuleSchema,
  updateNotificationStatusSchema
} from './notifications.schemas.js';
import { recordProjectChange } from './shared/change-log.service.js';

export async function createNotificationRule(agent: AgentContext, payload: unknown) {
  const data = createNotificationRuleSchema.parse(payload);

  const project = await prisma.project.findFirst({
    where: { id: data.projectId, agentId: agent.tenantId }
  });
  if (!project) {
    throw new Error('Project not found');
  }

  const rule = await prisma.projectNotificationRule.create({
    data: {
      projectId: data.projectId,
      name: data.name,
      triggerType: data.triggerType,
      triggerConfig: data.triggerConfig,
      channels: data.channels,
      isActive: data.isActive ?? true
    }
  });

  await recordProjectChange(agent, data.projectId, 'NOTIFICATION', rule.id, 'CREATED', rule);

  return rule;
}

export async function listNotificationRules(agent: AgentContext, projectId: string) {
  return prisma.projectNotificationRule.findMany({
    where: {
      projectId,
      project: {
        agentId: agent.tenantId
      }
    },
    include: {
      notifications: {
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  });
}

export async function updateNotificationRule(
  agent: AgentContext,
  id: string,
  payload: unknown
) {
  const data = updateNotificationRuleSchema.parse(payload);

  const rule = await prisma.projectNotificationRule.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!rule) {
    throw new Error('Notification rule not found');
  }

  const updated = await prisma.projectNotificationRule.update({
    where: { id },
    data
  });

  await recordProjectChange(agent, rule.projectId, 'NOTIFICATION', id, 'UPDATED', payload);

  return updated;
}

export async function triggerNotification(agent: AgentContext, id: string, payload: unknown) {
  const data = triggerNotificationSchema.parse(payload);

  const rule = await prisma.projectNotificationRule.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!rule) {
    throw new Error('Notification rule not found');
  }

  const notification = await prisma.projectNotification.create({
    data: {
      ruleId: id,
      projectId: rule.projectId,
      context: data.context,
      status: 'SENT',
      deliveredAt: new Date()
    }
  });

  await recordProjectChange(
    agent,
    rule.projectId,
    'NOTIFICATION',
    notification.id,
    'CREATED',
    notification
  );

  return notification;
}

export async function updateNotificationStatus(
  agent: AgentContext,
  notificationId: string,
  payload: unknown
) {
  const data = updateNotificationStatusSchema.parse(payload);

  const notification = await prisma.projectNotification.findFirst({
    where: {
      id: notificationId,
      rule: {
        project: {
          agentId: agent.tenantId
        }
      }
    }
  });

  if (!notification) {
    throw new Error('Notification not found');
  }

  const updated = await prisma.projectNotification.update({
    where: { id: notificationId },
    data: {
      status: data.status,
      readAt: data.status === 'READ' ? new Date(data.timestamp ?? Date.now()) : notification.readAt,
      deliveredAt:
        data.status === 'SENT'
          ? new Date(data.timestamp ?? Date.now())
          : notification.deliveredAt
    }
  });

  await recordProjectChange(
    agent,
    notification.projectId,
    'NOTIFICATION',
    notificationId,
    'UPDATED',
    payload
  );

  return updated;
}
