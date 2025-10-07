import { FastifyInstance } from 'fastify';

import {
  attachmentLinkSchema,
  attachmentQuerySchema,
  createAttachmentSchema
} from '../../modules/files/file.schemas.js';
import {
  createAttachment,
  linkAttachment,
  listAttachments
} from '../../modules/files/file.service.js';

export async function registerFileRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const payload = createAttachmentSchema.parse(request.body);
    const attachment = await createAttachment(request.agent, payload);
    return reply.code(201).send(attachment);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = attachmentQuerySchema.parse(request.query);
    const items = await listAttachments(request.agent, query);
    return { items };
  });

  app.post('/:id/link', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    const payload = attachmentLinkSchema.parse(request.body);
    const result = await linkAttachment(request.agent, params.id, payload);
    return reply.code(201).send(result);
  });
}
