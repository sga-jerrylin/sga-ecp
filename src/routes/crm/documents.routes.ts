import { FastifyInstance } from 'fastify';

import {
  createDocument,
  listDocuments
} from '../../modules/crm/documents.service.js';

export async function registerDocumentRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const document = await createDocument(request.agent, request.body);
    return reply.code(201).send(document);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const items = await listDocuments(request.agent, request.query);
    return { items };
  });
}
