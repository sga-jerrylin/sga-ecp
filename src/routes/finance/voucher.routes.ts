import { FastifyInstance } from 'fastify';

import {
  createVoucherSchema,
  transitionVoucherSchema
} from '../../modules/finance/voucher.schemas.js';
import { confirmVoucher, createVoucher, listVouchers, voidVoucher } from '../../modules/finance/voucher.service.js';

export async function registerVoucherRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const payload = createVoucherSchema.parse(request.body);
    const voucher = await createVoucher(request.agent, payload);
    return reply.code(201).send(voucher);
  });

  app.get('/', async (request) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const vouchers = await listVouchers(request.agent);
    return { items: vouchers };
  });

  app.post('/:id/transition', async (request, reply) => {
    if (!request.agent) {
      throw app.httpErrors.unauthorized('Agent context missing');
    }
    const params = request.params as { id: string };
    const body = transitionVoucherSchema.parse(request.body);

    let result;
    if (body.action === 'confirm') {
      result = await confirmVoucher(request.agent, params.id);
    } else {
      result = await voidVoucher(request.agent, params.id);
    }

    return reply.code(200).send(result);
  });
}
