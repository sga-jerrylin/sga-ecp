import fastifyPlugin from 'fastify-plugin';
import { z } from 'zod';

const agentHeadersSchema = z.object({
  'x-agent-tenant-id': z.string().min(1, 'Missing x-agent-tenant-id header'),
  'x-agent-role': z.string().min(1, 'Missing x-agent-role header'),
  authorization: z.string().min(1, 'Missing authorization header')
});

export interface AgentContext {
  tenantId: string;
  role: string;
  token: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    agent?: AgentContext;
  }
}

const agentAuthPlugin = fastifyPlugin(async (fastify) => {
  fastify.decorateRequest('agent', null);

  fastify.addHook('preHandler', async (request) => {
    // 跳过静态文件和公共路径
    const publicPaths = [
      '/import.html',
      '/health',
      '/favicon.ico',
      '/system/config/dify',        // Agent 配置接口（GET/POST）
      '/system/initialize/upload'   // 数据导入接口
    ];
    const isPublicPath = publicPaths.some(path => request.url.startsWith(path));
    const isStaticFile = request.url.match(/\.(html|css|js|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/i);

    if (isPublicPath || isStaticFile) {
      return; // 跳过认证
    }

    const result = agentHeadersSchema.safeParse(request.headers);
    if (!result.success) {
      const issues = result.error.issues.map((issue) => issue.message).join(', ');
      throw fastify.httpErrors.unauthorized(`Invalid agent headers: ${issues}`);
    }

    const headers = result.data;
    const token = headers.authorization.replace(/^Bearer\s+/i, '');

    // TODO: validate token signature once identity provider is in place.
    if (!token) {
      throw fastify.httpErrors.unauthorized('Invalid authorization token');
    }

    request.agent = {
      tenantId: headers['x-agent-tenant-id'],
      role: headers['x-agent-role'],
      token
    };
  });
});

export { agentAuthPlugin };
