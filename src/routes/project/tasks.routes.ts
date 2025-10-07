import { FastifyInstance } from 'fastify';

import {
  createTask,
  deleteTask,
  getTaskDetail,
  listProjectTasks,
  listUpcomingTasks,
  updateTask
} from '../../modules/project/tasks.service.js';

export async function registerTaskRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const task = await createTask(request.agent, request.body);
    return reply.code(201).send(task);
  });

  app.get('/project/:projectId', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { projectId: string };
    return {
      items: await listProjectTasks(request.agent, params.projectId, request.query)
    };
  });

  app.get('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return getTaskDetail(request.agent, params.id);
  });

  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateTask(request.agent, params.id, request.body);
  });

  app.delete('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return deleteTask(request.agent, params.id);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return { items: await listUpcomingTasks(request.agent, request.query) };
  });
}
