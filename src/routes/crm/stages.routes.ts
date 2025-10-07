import { FastifyInstance } from 'fastify';

import {
  createStage,
  listStages,
  updateStage
} from '../../modules/crm/stages.service.js';

export async function registerStageRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const stage = await createStage(request.agent, request.body);
    return reply.code(201).send(stage);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listStages(request.agent);
    return { items };
  });

  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    const stage = await updateStage(request.agent, params.id, request.body);
    return stage;
  });
}
