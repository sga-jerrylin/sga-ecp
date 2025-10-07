import { FastifyInstance } from 'fastify';

import {
  createInteraction,
  listInteractions
} from '../../modules/crm/interactions.service.js';

export async function registerInteractionRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const interaction = await createInteraction(request.agent, request.body);
    return reply.code(201).send(interaction);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listInteractions(request.agent, request.query);
    return { items };
  });
}
