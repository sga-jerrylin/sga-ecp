import { FastifyInstance } from 'fastify';

import { baseReportQuerySchema } from '../../modules/reports/report.schemas.js';
import {
  getAccountBreakdown,
  getCashflowTrend,
  getEquityDistribution,
  getIncomeExpenseSummary,
  getProjectProfit
} from '../../modules/reports/report.service.js';

export async function registerReportRoutes(app: FastifyInstance) {
  app.get('/summary', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = baseReportQuerySchema.parse(request.query);
    const data = await getIncomeExpenseSummary(request.agent, query);
    return { items: data };
  });

  app.get('/projects', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = baseReportQuerySchema.parse(request.query);
    const data = await getProjectProfit(request.agent, query);
    return { items: data };
  });

  app.get('/equity', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = baseReportQuerySchema.parse(request.query);
    const data = await getEquityDistribution(request.agent, query);
    return { items: data };
  });

  app.get('/accounts', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = baseReportQuerySchema.parse(request.query);
    const data = await getAccountBreakdown(request.agent, query);
    return { items: data };
  });

  app.get('/cashflow', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const query = baseReportQuerySchema.parse(request.query);
    const data = await getCashflowTrend(request.agent, query);
    return { items: data };
  });
}
