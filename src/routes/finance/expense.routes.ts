import { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { createExpense, listExpenses } from '../../modules/finance/expense.service.js';
import { createExpenseSchema } from '../../modules/finance/expense.schemas.js';

const expenseQuerySchema = z.object({
  projectId: z.string().optional()
});

export async function registerExpenseRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const body = createExpenseSchema.parse(request.body);
    const expense = await createExpense(request.agent, body);
    return reply.code(201).send(expense);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = expenseQuerySchema.parse(request.query);
    const items = await listExpenses(request.agent, query);
    return { items };
  });
}
