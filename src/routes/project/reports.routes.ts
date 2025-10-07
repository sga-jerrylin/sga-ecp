import { FastifyInstance } from 'fastify';

import {
  getOverdueRiskReport,
  getProjectFinanceReport,
  getResourceUtilizationReport,
  getTaskProgressReport
} from '../../modules/project/reports.service.js';

export async function registerProjectReportRoutes(app: FastifyInstance) {
  app.get('/finance', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return {
      items: await getProjectFinanceReport(request.agent, request.query)
    };
  });

  app.get('/tasks', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return {
      items: await getTaskProgressReport(request.agent, request.query)
    };
  });

  app.get('/resources', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return {
      items: await getResourceUtilizationReport(request.agent, request.query)
    };
  });

  app.get('/risks', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    return {
      items: await getOverdueRiskReport(request.agent, request.query)
    };
  });
}
