import { FastifyInstance } from 'fastify';

import { getRecommendedTasks, reorderTasks } from '../../modules/project/scheduler.service.js';

export async function registerSchedulerRoutes(app: FastifyInstance) {
  app.get('/recommendations', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return {
      items: await getRecommendedTasks(request.agent, request.query)
    };
  });

  app.post('/reorder', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return reorderTasks(request.agent, request.body);
  });
}
