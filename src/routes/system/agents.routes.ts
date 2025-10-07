import { FastifyInstance } from 'fastify';

import {
  agentQuerySchema,
  registerAgentSchema
} from '../../modules/agents/agents.schemas.js';
import { listAgents, registerAgent } from '../../modules/agents/agents.service.js';

export async function registerAgentRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    const body = registerAgentSchema.parse(request.body);
    const agent = await registerAgent(body);
    return reply.code(201).send(agent);
  });

  app.get('/', async (request) => {
    const query = agentQuerySchema.parse(request.query);
    const agents = await listAgents(query.status);
    return { items: agents };
  });
}
