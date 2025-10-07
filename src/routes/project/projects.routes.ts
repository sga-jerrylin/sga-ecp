import { FastifyInstance } from 'fastify';

import {
  createProject,
  getProjectDetail,
  listProjects,
  transitionProject,
  updateProject
} from '../../modules/project/projects.service.js';

export async function registerProjectRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const project = await createProject(request.agent, request.body);
    return reply.code(201).send(project);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listProjects(request.agent, request.query);
    return { items };
  });

  app.get('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return getProjectDetail(request.agent, params.id);
  });

  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateProject(request.agent, params.id, request.body);
  });

  app.post('/:id/transition', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return transitionProject(request.agent, params.id, request.body);
  });
}
