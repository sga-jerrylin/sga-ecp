import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createTaskSchema,
  listTaskQuerySchema,
  updateTaskSchema
} from './tasks.schemas.js';
import { recordProjectChange } from './shared/change-log.service.js';

export async function createTask(agent: AgentContext, payload: unknown) {
  const data = createTaskSchema.parse(payload);

  const project = await prisma.project.findFirst({
    where: { id: data.projectId, agentId: agent.tenantId }
  });
  if (!project) {
    throw new Error('Project not found');
  }

  const task = await prisma.projectTask.create({
    data: {
      projectId: data.projectId,
      parentTaskId: data.parentTaskId,
      name: data.name,
      description: data.description,
      assigneeAgentId: data.assigneeAgentId,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      status: data.status,
      priority: data.priority,
      estimatedEffort:
        typeof data.estimatedEffort === 'number'
          ? new Prisma.Decimal(data.estimatedEffort)
          : undefined,
      actualEffort:
        typeof data.actualEffort === 'number' ? new Prisma.Decimal(data.actualEffort) : undefined,
      costAllocated:
        typeof data.costAllocated === 'number' ? new Prisma.Decimal(data.costAllocated) : undefined,
      remarks: data.remarks,
      attachments: data.attachments ?? []
    }
  });

  if (data.dependencies && data.dependencies.length > 0) {
    await prisma.projectTaskDependency.createMany({
      data: data.dependencies.map((dep) => ({
        taskId: task.id,
        dependsOnTaskId: dep.taskId,
        type: dep.type ?? 'FINISH_TO_START'
      }))
    });
  }

  await recordProjectChange(agent, data.projectId, 'TASK', task.id, 'CREATED', task);

  return getTaskDetail(agent, task.id);
}

export async function getTaskDetail(agent: AgentContext, id: string) {
  const task = await prisma.projectTask.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    },
    include: {
      subTasks: true,
      dependencies: {
        include: {
          dependsOn: true
        }
      },
      dependents: {
        include: {
          task: true
        }
      },
      documents: true
    }
  });

  if (!task) {
    throw new Error('Task not found');
  }

  return task;
}

export async function updateTask(agent: AgentContext, id: string, payload: unknown) {
  const data = updateTaskSchema.parse(payload);

  const task = await prisma.projectTask.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!task) {
    throw new Error('Task not found');
  }

  const updateData: Prisma.ProjectTaskUpdateInput = {
    name: data.name ?? task.name,
    description: data.description ?? task.description,
    assigneeAgentId: data.assigneeAgentId ?? task.assigneeAgentId,
    status: data.status ?? task.status,
    priority: data.priority ?? task.priority,
    remarks: data.remarks ?? task.remarks,
    startDate: data.startDate ? new Date(data.startDate) : task.startDate,
    dueDate: data.dueDate ? new Date(data.dueDate) : task.dueDate,
    actualEndDate: data.actualEndDate ? new Date(data.actualEndDate) : task.actualEndDate,
    estimatedEffort:
      typeof data.estimatedEffort === 'number'
        ? new Prisma.Decimal(data.estimatedEffort)
        : task.estimatedEffort ?? undefined,
    actualEffort:
      typeof data.actualEffort === 'number'
        ? new Prisma.Decimal(data.actualEffort)
        : task.actualEffort ?? undefined,
    costAllocated:
      typeof data.costAllocated === 'number'
        ? new Prisma.Decimal(data.costAllocated)
        : task.costAllocated ?? undefined,
    attachments: data.attachments ?? task.attachments
  };

  if (data.parentTaskId !== undefined) {
    updateData.parentTask = data.parentTaskId
      ? { connect: { id: data.parentTaskId } }
      : { disconnect: true };
  }

  const updated = await prisma.projectTask.update({
    where: { id },
    data: updateData
  });

  if (data.dependencies) {
    await prisma.projectTaskDependency.deleteMany({
      where: { taskId: id }
    });
    if (data.dependencies.length > 0) {
      await prisma.projectTaskDependency.createMany({
        data: data.dependencies.map((dep) => ({
          taskId: id,
          dependsOnTaskId: dep.taskId,
          type: dep.type ?? 'FINISH_TO_START'
        }))
      });
    }
  }

  await recordProjectChange(agent, task.projectId, 'TASK', id, 'UPDATED', payload);

  return getTaskDetail(agent, id);
}

export async function deleteTask(agent: AgentContext, id: string) {
  const task = await prisma.projectTask.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });
  if (!task) {
    throw new Error('Task not found');
  }

  await prisma.projectTask.delete({
    where: { id }
  });

  await recordProjectChange(agent, task.projectId, 'TASK', id, 'DELETED', null);

  return { success: true };
}

export async function listProjectTasks(
  agent: AgentContext,
  projectId: string,
  query: unknown
) {
  const filters = listTaskQuerySchema.parse(query);

  const project = await prisma.project.findFirst({
    where: { id: projectId, agentId: agent.tenantId }
  });
  if (!project) {
    throw new Error('Project not found');
  }

  return prisma.projectTask.findMany({
    where: {
      projectId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.assigneeAgentId ? { assigneeAgentId: filters.assigneeAgentId } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.dueFrom || filters.dueTo
        ? {
            dueDate: {
              ...(filters.dueFrom ? { gte: new Date(filters.dueFrom) } : {}),
              ...(filters.dueTo ? { lte: new Date(filters.dueTo) } : {})
            }
          }
        : {})
    },
    orderBy: [{ priority: 'desc' }, { dueDate: 'asc' }]
  });
}

export async function listUpcomingTasks(agent: AgentContext, query: unknown) {
  const filters = listTaskQuerySchema.parse(query);

  return prisma.projectTask.findMany({
    where: {
      project: {
        agentId: agent.tenantId
      },
      status: filters.status ?? undefined,
      assigneeAgentId: filters.assigneeAgentId ?? undefined,
      dueDate: filters.dueTo
        ? {
            lte: new Date(filters.dueTo)
          }
        : undefined
    },
    orderBy: { dueDate: 'asc' },
    take: 20
  });
}
