import { FastifyInstance } from 'fastify';

import {
  createProjectDocument,
  getProjectDocument,
  listProjectDocuments,
  listTaskDocuments,
  updateProjectDocument
} from '../../modules/project/documents.service.js';

export async function registerProjectDocumentRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const document = await createProjectDocument(request.agent, request.body);
    return reply.code(201).send(document);
  });

  app.get('/project/:projectId', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { projectId: string };
    return { items: await listProjectDocuments(request.agent, params.projectId) };
  });

  app.get('/task/:taskId', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { taskId: string };
    return { items: await listTaskDocuments(request.agent, params.taskId) };
  });

  app.get('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return getProjectDocument(request.agent, params.id);
  });

  app.patch('/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateProjectDocument(request.agent, params.id, request.body);
  });
}
