import Fastify, { FastifyInstance } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifySensible from '@fastify/sensible';
import fastifySwagger from '@fastify/swagger';
import fastifyStatic from '@fastify/static';
import fastifyMultipart from '@fastify/multipart';
import path from 'path';
import { fileURLToPath } from 'url';

import { agentAuthPlugin } from './plugins/agent-auth.js';
import { registerRoutes } from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      transport:
        process.env.NODE_ENV !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard'
              }
            }
          : undefined
    }
  });

  await app.register(fastifySensible);
  await app.register(fastifyCors, { origin: true });

  // 文件上传支持
  await app.register(fastifyMultipart, {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB
      files: 10
    }
  });

  // 静态文件服务
  await app.register(fastifyStatic, {
    root: path.join(__dirname, '../public'),
    prefix: '/'
  });

  await app.register(fastifyRateLimit, {
    max: 1000,
    timeWindow: '1 minute',
    keyGenerator: (request) => request.headers['x-agent-tenant-id']?.toString() ?? request.ip
  });

  await app.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'ECP Agent-First ERP API',
        version: '0.1.0'
      }
    }
  });

  await app.register(agentAuthPlugin);
  await registerRoutes(app);

  return app;
}
