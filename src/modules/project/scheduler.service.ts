import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { recordProjectChange } from './shared/change-log.service.js';
import { reorderTasksSchema, schedulerQuerySchema } from './scheduler.schemas.js';

export async function getRecommendedTasks(agent: AgentContext, payload: unknown) {
  const query = schedulerQuerySchema.parse(payload);

  const tasks = await prisma.projectTask.findMany({
    where: {
      project: {
        agentId: agent.tenantId,
        ...(query.projectIds ? { id: { in: query.projectIds } } : {})
      },
      status: {
        in: ['NOT_STARTED', 'IN_PROGRESS', 'BLOCKED']
      }
    },
    include: {
      project: {
        select: { name: true }
      }
    },
    orderBy: [
      { priority: 'desc' },
      { dueDate: 'asc' },
      { updatedAt: 'asc' }
    ],
    take: query.limit ?? 20
  });

  const today = new Date();

  return tasks.map((task) => {
    const dueDate = task.dueDate;
    const score =
      (task.priority === 'CRITICAL'
        ? 100
        : task.priority === 'HIGH'
        ? 80
        : task.priority === 'MEDIUM'
        ? 60
        : 40) +
      (dueDate ? Math.max(0, 30 - Math.floor((dueDate.getTime() - today.getTime()) / 86400000)) : 10);

    return {
      taskId: task.id,
      projectId: task.projectId,
      projectName: task.project.name,
      taskName: task.name,
      status: task.status,
      priority: task.priority,
      dueDate,
      score,
      reason: dueDate && dueDate < today ? 'Overdue task' : 'Priority recommendation'
    };
  });
}

export async function reorderTasks(agent: AgentContext, payload: unknown) {
  const data = reorderTasksSchema.parse(payload);

  const tasks = await prisma.projectTask.findMany({
    where: {
      projectId: data.projectId,
      project: {
        agentId: agent.tenantId
      }
    },
    orderBy: [
      { priority: 'desc' },
      { updatedAt: 'asc' }
    ]
  });

  const reordered = tasks.map((task, index) => ({
    taskId: task.id,
    suggestedOrder: index + 1,
    priority: task.priority,
    status: task.status
  }));

  await recordProjectChange(
    agent,
    data.projectId,
    'TASK',
    data.projectId,
    'UPDATED',
    {
      type: 'SCHEDULER_REORDER',
      context: data.context,
      reordered
    }
  );

  return {
    projectId: data.projectId,
    reordered
  };
}
