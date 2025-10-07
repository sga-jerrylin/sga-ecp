import { FastifyInstance } from 'fastify';

import {
  createCustomer,
  listCustomers,
  updateCustomer
} from '../../modules/crm/customers.service.js';

export async function registerCustomerRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const customer = await createCustomer(request.agent, request.body);
    return reply.code(201).send(customer);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listCustomers(request.agent, request.query);
    return { items };
  });

  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateCustomer(request.agent, params.id, request.body);
  });
}
