import { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { createIncome, listIncome } from '../../modules/finance/income.service.js';
import { createIncomeSchema } from '../../modules/finance/income.schemas.js';

const incomeQuerySchema = z.object({
  projectId: z.string().optional()
});

export async function registerIncomeRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const body = createIncomeSchema.parse(request.body);
    const income = await createIncome(request.agent, body);
    return reply.code(201).send(income);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = incomeQuerySchema.parse(request.query);
    const items = await listIncome(request.agent, query);
    return { items };
  });
}
