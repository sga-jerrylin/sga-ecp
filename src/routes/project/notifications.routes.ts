import { FastifyInstance } from 'fastify';

import {
  createNotificationRule,
  listNotificationRules,
  triggerNotification,
  updateNotificationRule,
  updateNotificationStatus
} from '../../modules/project/notifications.service.js';

export async function registerNotificationRoutes(app: FastifyInstance) {
  app.post('/rules', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const rule = await createNotificationRule(request.agent, request.body);
    return reply.code(201).send(rule);
  });

  app.get('/rules/:projectId', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { projectId: string };
    const items = await listNotificationRules(request.agent, params.projectId);
    return { items };
  });

  app.patch('/rules/:id', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateNotificationRule(request.agent, params.id, request.body);
  });

  app.post('/rules/:id/trigger', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return triggerNotification(request.agent, params.id, request.body);
  });

  app.patch('/notifications/:id/status', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    return updateNotificationStatus(request.agent, params.id, request.body);
  });
}
