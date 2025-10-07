import { FastifyInstance } from 'fastify';

import { listProjectChanges } from '../../modules/project/shared/change-log.service.js';

export async function registerProjectChangeRoutes(app: FastifyInstance) {
  app.get('/:projectId', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { projectId: string };
    const query = request.query as { entityType?: string; entityId?: string };
    const items = await listProjectChanges(request.agent, params.projectId, {
      entityType: query.entityType as any,
      entityId: query.entityId
    });
    return { items };
  });
}
