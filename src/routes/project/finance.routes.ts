import { FastifyInstance } from 'fastify';

import {
  createProjectAllocation,
  createProjectCost,
  createProjectRevenue,
  getProjectFinanceSummary,
  refreshProjectFinanceSummary,
  updateProjectAllocation,
  updateProjectCost,
  updateProjectRevenue
} from '../../modules/project/finance.service.js';

export async function registerProjectFinanceRoutes(app: FastifyInstance) {
  app.post('/revenues', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const revenue = await createProjectRevenue(request.agent, request.body);
    return reply.code(201).send(revenue);
  });

  app.put('/revenues/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateProjectRevenue(request.agent, params.id, request.body);
  });

  app.post('/costs', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const cost = await createProjectCost(request.agent, request.body);
    return reply.code(201).send(cost);
  });

  app.put('/costs/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateProjectCost(request.agent, params.id, request.body);
  });

  app.post('/allocations', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const allocation = await createProjectAllocation(request.agent, request.body);
    return reply.code(201).send(allocation);
  });

  app.put('/allocations/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateProjectAllocation(request.agent, params.id, request.body);
  });

  app.get('/summary/:projectId', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { projectId: string };
    return getProjectFinanceSummary(request.agent, params.projectId);
  });

  app.post('/summary/:projectId/refresh', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { projectId: string };
    return refreshProjectFinanceSummary(request.agent, params.projectId);
  });
}
