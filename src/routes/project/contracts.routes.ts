import { FastifyInstance } from 'fastify';

import {
  createContract,
  createMilestone,
  getContract,
  updateContract,
  updateMilestone,
  updateMilestoneStatus
} from '../../modules/project/contracts.service.js';

export async function registerContractRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const contract = await createContract(request.agent, request.body);
    return reply.code(201).send(contract);
  });

  app.get('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return getContract(request.agent, params.id);
  });

  app.put('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateContract(request.agent, params.id, request.body);
  });

  app.post('/:id/milestones', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    const milestone = await createMilestone(request.agent, params.id, request.body);
    return reply.code(201).send(milestone);
  });

  app.put('/milestones/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateMilestone(request.agent, params.id, request.body);
  });

  app.post('/milestones/:id/transition', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateMilestoneStatus(request.agent, params.id, request.body);
  });
}
