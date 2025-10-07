import { FastifyInstance } from 'fastify';
import {
  createTodo,
  getTodosByDate,
  listTodos,
  updateTodo,
  batchUpdateTodos,
  deleteTodo,
  generateDailyTodos,
  sendDailyTodoNotification
} from '../../modules/todo/todo.service.js';
import { buildTodoGenerationContext } from '../../modules/todo/context-builder.service.js';

export async function registerTodoRoutes(app: FastifyInstance) {
  // 创建 TODO
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const todo = await createTodo(request.agent, request.body);
    return reply.code(201).send(todo);
  });

  // 获取特定日期的 TODO
  app.get('/date/:date', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { date: string };
    const todos = await getTodosByDate(request.agent, params.date);
    return { items: todos, count: todos.length };
  });

  // 查询 TODO 列表
  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const todos = await listTodos(request.agent, request.query);
    return { items: todos, count: todos.length };
  });

  // 更新 TODO
  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateTodo(request.agent, params.id, request.body);
  });

  // 批量更新 TODO
  app.post('/batch-update', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return batchUpdateTodos(request.agent, request.body);
  });

  // 删除 TODO
  app.delete('/:id', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    await deleteTodo(request.agent, params.id);
    return reply.code(204).send();
  });

  // 手动触发生成今日 TODO
  app.post('/generate/today', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const today = new Date();
    const todos = await generateDailyTodos(request.agent.tenantId, today);
    return reply.code(201).send({ generated: todos.length, items: todos });
  });

  // 手动发送今日 TODO 通知
  app.post('/notify/today', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const today = new Date();
    return sendDailyTodoNotification(request.agent.tenantId, today);
  });

  // 预览上下文数据（调试用）
  app.get('/context/preview', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const today = new Date();
    const context = await buildTodoGenerationContext(request.agent.tenantId, today);
    return context;
  });
}

