import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { difyClient } from '../../infra/dify-client.js';
import { wechatNotifier } from '../../infra/wechat-notifier.js';
import { buildTodoGenerationContext } from './context-builder.service.js';
import {
  createTodoSchema,
  updateTodoSchema,
  listTodoQuerySchema,
  batchUpdateTodoSchema
} from './todo.schemas.js';

/**
 * 创建 TODO
 */
export async function createTodo(agent: AgentContext, payload: unknown) {
  const data = createTodoSchema.parse(payload);

  const todo = await prisma.dailyTodo.create({
    data: {
      agentId: agent.tenantId,
      todoDate: new Date(data.todoDate),
      title: data.title,
      description: data.description,
      priority: data.priority,
      relatedTaskId: data.relatedTaskId,
      relatedProjectId: data.relatedProjectId,
      tags: data.tags ?? [],
      customData: data.customData,
      source: 'MANUAL'
    },
    include: {
      relatedTask: true,
      relatedProject: true
    }
  });

  return todo;
}

/**
 * 获取特定日期的 TODO 列表
 */
export async function getTodosByDate(agent: AgentContext, date: string) {
  const todos = await prisma.dailyTodo.findMany({
    where: {
      agentId: agent.tenantId,
      todoDate: new Date(date)
    },
    include: {
      relatedTask: {
        select: {
          id: true,
          name: true,
          status: true,
          priority: true
        }
      },
      relatedProject: {
        select: {
          id: true,
          name: true,
          status: true
        }
      }
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }]
  });

  return todos;
}

/**
 * 查询 TODO 列表
 */
export async function listTodos(agent: AgentContext, query: unknown) {
  const filters = listTodoQuerySchema.parse(query);

  const where: any = {
    agentId: agent.tenantId
  };

  if (filters.todoDate) {
    where.todoDate = new Date(filters.todoDate);
  }

  if (filters.dateFrom || filters.dateTo) {
    where.todoDate = {};
    if (filters.dateFrom) {
      where.todoDate.gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      where.todoDate.lte = new Date(filters.dateTo);
    }
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.priority) {
    where.priority = filters.priority;
  }

  if (filters.source) {
    where.source = filters.source;
  }

  const todos = await prisma.dailyTodo.findMany({
    where,
    include: {
      relatedTask: true,
      relatedProject: true
    },
    orderBy: [{ todoDate: 'desc' }, { priority: 'desc' }, { createdAt: 'asc' }]
  });

  return todos;
}

/**
 * 更新 TODO
 */
export async function updateTodo(agent: AgentContext, id: string, payload: unknown) {
  const data = updateTodoSchema.parse(payload);

  const todo = await prisma.dailyTodo.findFirst({
    where: {
      id,
      agentId: agent.tenantId
    }
  });

  if (!todo) {
    throw new Error('Todo not found');
  }

  const updated = await prisma.dailyTodo.update({
    where: { id },
    data: {
      ...data,
      completedAt: data.status === 'COMPLETED' ? new Date() : todo.completedAt
    },
    include: {
      relatedTask: true,
      relatedProject: true
    }
  });

  return updated;
}

/**
 * 批量更新 TODO
 */
export async function batchUpdateTodos(agent: AgentContext, payload: unknown) {
  const data = batchUpdateTodoSchema.parse(payload);

  const updateData: any = {};
  if (data.status) {
    updateData.status = data.status;
    if (data.status === 'COMPLETED') {
      updateData.completedAt = new Date();
    }
  }
  if (data.priority) {
    updateData.priority = data.priority;
  }

  const result = await prisma.dailyTodo.updateMany({
    where: {
      id: { in: data.todoIds },
      agentId: agent.tenantId
    },
    data: updateData
  });

  return { updated: result.count };
}

/**
 * 删除 TODO
 */
export async function deleteTodo(agent: AgentContext, id: string) {
  const todo = await prisma.dailyTodo.findFirst({
    where: {
      id,
      agentId: agent.tenantId
    }
  });

  if (!todo) {
    throw new Error('Todo not found');
  }

  await prisma.dailyTodo.delete({
    where: { id }
  });

  return { success: true };
}

/**
 * 使用 Dify 智能体生成每日 TODO
 */
export async function generateDailyTodos(agentId: string, date: Date) {
  const dateStr = date.toISOString().split('T')[0];

  console.log(`📊 Building context for agent ${agentId}...`);
  const context = await buildTodoGenerationContext(agentId, date);

  console.log(`🤖 Calling Dify AI agent (will retry if needed)...`);
  const aiTodos = await difyClient.generateDailyTodos(context);

  console.log(`✅ AI generated ${aiTodos.length} todo suggestions`);

  const savedTodos = [];
  for (const aiTodo of aiTodos) {
    try {
      const existing = await prisma.dailyTodo.findFirst({
        where: {
          agentId,
          todoDate: date,
          title: aiTodo.title
        }
      });

      if (existing) {
        console.log(`⏭️  Skipping duplicate: ${aiTodo.title}`);
        continue;
      }

      const todo = await prisma.dailyTodo.create({
        data: {
          agentId,
          todoDate: date,
          title: aiTodo.title,
          description: aiTodo.description || aiTodo.reason || '',
          priority: aiTodo.priority || 'MEDIUM',
          relatedProjectId: aiTodo.relatedProjectId,
          relatedTaskId: aiTodo.relatedTaskId,
          source: 'AUTO_GENERATED',
          tags: ['ai-generated', 'dify'],
          customData: {
            estimatedTime: aiTodo.estimatedTime,
            reason: aiTodo.reason,
            generatedAt: new Date().toISOString()
          }
        }
      });

      savedTodos.push(todo);
      console.log(`✅ Saved: ${todo.title}`);
    } catch (error) {
      console.error(`❌ Failed to save "${aiTodo.title}":`, error);
    }
  }

  return savedTodos;
}

/**
 * 发送每日 TODO 通知
 */
export async function sendDailyTodoNotification(agentId: string, date: Date) {
  const todos = await prisma.dailyTodo.findMany({
    where: {
      agentId,
      todoDate: date,
      status: {
        notIn: ['COMPLETED', 'CANCELLED']
      }
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }]
  });

  if (todos.length === 0) {
    return { sent: false, reason: 'No todos for today' };
  }

  try {
    await wechatNotifier.sendDailyTodoNotification(agentId, todos);

    await prisma.dailyTodo.updateMany({
      where: {
        id: { in: todos.map((t) => t.id) }
      },
      data: {
        notificationSent: true,
        notificationSentAt: new Date()
      }
    });

    return { sent: true, count: todos.length };
  } catch (error) {
    console.error('Failed to send daily todo notification:', error);
    return { sent: false, error: (error as Error).message };
  }
}

