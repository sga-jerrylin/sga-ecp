import { prisma } from '../../infra/prisma.js';

/**
 * 为智能体构建完整的上下文数据
 */
export async function buildTodoGenerationContext(agentId: string, targetDate: Date) {
  const dateStr = targetDate.toISOString().split('T')[0];

  // 1. 获取所有项目及其详细信息
  const projects = await prisma.project.findMany({
    where: {
      agentId,
      status: {
        notIn: ['ARCHIVED', 'CANCELLED']
      }
    },
    include: {
      contracts: {
        orderBy: { createdAt: 'desc' }
      },
      milestones: {
        where: {
          status: {
            notIn: ['COMPLETED']
          }
        },
        orderBy: { dueDate: 'asc' }
      },
      tasks: {
        where: {
          status: {
            notIn: ['COMPLETED', 'CANCELLED']
          }
        },
        orderBy: [{ priority: 'desc' }, { dueDate: 'asc' }]
      }
    }
  });

  // 2. 获取最近7天的历史TODO
  const sevenDaysAgo = new Date(targetDate);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const historicalTodos = await prisma.dailyTodo.findMany({
    where: {
      agentId,
      todoDate: {
        gte: sevenDaysAgo,
        lt: targetDate
      }
    },
    orderBy: { todoDate: 'desc' },
    select: {
      todoDate: true,
      title: true,
      status: true,
      priority: true,
      completedAt: true
    }
  });

  // 3. 计算统计数据
  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status === 'EXECUTING' || p.status === 'MONITORING').length;

  const allTasks = projects.flatMap((p) => p.tasks);
  const pendingTasks = allTasks.length;

  const today = new Date(dateStr);
  const overdueTasks = allTasks.filter((t) => t.dueDate && new Date(t.dueDate) < today).length;

  const upcomingMilestones = projects
    .flatMap((p) => p.milestones)
    .filter((m) => {
      if (!m.dueDate) return false;
      const dueDate = new Date(m.dueDate);
      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
      return dueDate >= today && dueDate <= thirtyDaysLater;
    }).length;

  // 4. 格式化数据
  const formattedProjects = projects.map((project) => ({
    id: project.id,
    name: project.name,
    status: project.status,
    type: project.projectType,
    startDate: project.startDate?.toISOString().split('T')[0],
    plannedEndDate: project.plannedEndDate?.toISOString().split('T')[0],
    budgetAmount: project.budgetAmount ? Number(project.budgetAmount) : undefined,
    contracts: project.contracts.map((c) => ({
      contractNo: c.contractNo,
      signDate: c.signDate?.toISOString().split('T')[0],
      effectiveDate: c.effectiveDate?.toISOString().split('T')[0],
      expiryDate: c.expiryDate?.toISOString().split('T')[0],
      totalAmount: Number(c.totalAmount)
    })),
    milestones: project.milestones.map((m) => ({
      name: m.name,
      dueDate: m.dueDate?.toISOString().split('T')[0],
      paymentDueDate: m.paymentDueDate?.toISOString().split('T')[0],
      status: m.status,
      deliverableDesc: m.deliverableDesc
    })),
    tasks: project.tasks.map((t) => ({
      id: t.id,
      name: t.name,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate?.toISOString().split('T')[0],
      assigneeAgentId: t.assigneeAgentId,
      description: t.description
    }))
  }));

  const formattedHistoricalTodos = historicalTodos.map((todo) => ({
    date: todo.todoDate.toISOString().split('T')[0],
    title: todo.title,
    status: todo.status,
    priority: todo.priority,
    completedAt: todo.completedAt?.toISOString()
  }));

  return {
    currentDate: dateStr,
    projects: formattedProjects,
    historicalTodos: formattedHistoricalTodos,
    statistics: {
      totalProjects,
      activeProjects,
      pendingTasks,
      overdueTasks,
      upcomingMilestones
    }
  };
}

