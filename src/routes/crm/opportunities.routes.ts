import { FastifyInstance } from 'fastify';

import {
  createOpportunity,
  listOpportunities,
  updateOpportunity
} from '../../modules/crm/opportunities.service.js';

export async function registerOpportunityRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const opportunity = await createOpportunity(request.agent, request.body);
    return reply.code(201).send(opportunity);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listOpportunities(request.agent, request.query);
    return { items };
  });

  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateOpportunity(request.agent, params.id, request.body);
  });
}
