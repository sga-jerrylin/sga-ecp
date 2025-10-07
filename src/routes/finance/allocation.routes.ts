import { FastifyInstance } from 'fastify';

import {
  applyAllocationSchema,
  createAllocationRuleSchema
} from '../../modules/allocation/allocation.schemas.js';
import {
  applyAllocation,
  createAllocationRule,
  listAllocationRules
} from '../../modules/allocation/allocation.service.js';

export async function registerAllocationRoutes(app: FastifyInstance) {
  app.post('/rules', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const payload = createAllocationRuleSchema.parse(request.body);
    const rule = await createAllocationRule(request.agent, payload);
    return reply.code(201).send(rule);
  });

  app.get('/rules', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const rules = await listAllocationRules(request.agent);
    return { items: rules };
  });

  app.post('/apply', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const payload = applyAllocationSchema.parse(request.body);
    const application = await applyAllocation(request.agent, payload);
    return reply.code(201).send(application);
  });
}
