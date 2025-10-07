import { FastifyInstance } from 'fastify';
import { z } from 'zod';

import {
  applyEquityTemplate,
  createEquityEntity,
  createEquityTemplate,
  listEquityEntities,
  listEquitySettlements,
  listEquityTemplates,
  transitionSettlement
} from '../../modules/equity/equity.service.js';
import {
  applyEquityTemplateSchema,
  createEquityEntitySchema,
  createEquityTemplateSchema,
  settlementTransitionSchema
} from '../../modules/equity/equity.schemas.js';

const settlementQuerySchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'REJECTED']).optional()
});

export async function registerEquityRoutes(app: FastifyInstance) {
  app.post('/entities', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const entity = await createEquityEntity(request.agent, request.body);
    return reply.code(201).send(entity);
  });

  app.get('/entities', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listEquityEntities(request.agent);
    return { items };
  });

  app.post('/templates', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const payload = createEquityTemplateSchema.parse(request.body);
    const template = await createEquityTemplate(request.agent, payload);
    return reply.code(201).send(template);
  });

  app.get('/templates', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listEquityTemplates(request.agent);
    return { items };
  });

  app.post('/apply', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const payload = applyEquityTemplateSchema.parse(request.body);
    const settlements = await applyEquityTemplate(request.agent, payload);
    return reply.code(201).send({ items: settlements });
  });

  app.get('/settlements', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = settlementQuerySchema.parse(request.query);
    const items = await listEquitySettlements(request.agent, query.status);
    return { items };
  });

  app.post('/settlements/:id/transition', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    const payload = settlementTransitionSchema.parse(request.body);
    const result = await transitionSettlement(request.agent, params.id, payload);
    return reply.code(200).send(result);
  });
}
