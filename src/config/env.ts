import 'dotenv/config';

const REQUIRED_VARS = ['PORT', 'JWT_SECRET'];

const defaults: Record<string, string> = {
  PORT: '4000',
  JWT_SECRET: 'change-this-secret-in-production',
  TODO_GENERATION_TIME: '08:00',
  TODO_TIMEZONE: 'Asia/Shanghai',
  DIFY_CONVERSATION_ID: 'todo-generation-conversation',
  DIFY_USER_ID: 'system-scheduler',
  DIFY_MAX_RETRIES: '3',
  DIFY_RETRY_DELAY: '2000'
};

for (const key of REQUIRED_VARS) {
  if (!process.env[key] && !defaults[key]) {
    throw new Error(`Missing required environment variable ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT ?? defaults.PORT),
  jwtSecret: process.env.JWT_SECRET ?? defaults.JWT_SECRET,

  // Dify 智能体配置
  dify: {
    apiUrl: process.env.DIFY_API_URL ?? 'http://192.144.232.60/v1',
    apiKey: process.env.DIFY_API_KEY ?? '',
    conversationId: process.env.DIFY_CONVERSATION_ID ?? defaults.DIFY_CONVERSATION_ID,
    userId: process.env.DIFY_USER_ID ?? defaults.DIFY_USER_ID,
    maxRetries: Number(process.env.DIFY_MAX_RETRIES ?? defaults.DIFY_MAX_RETRIES),
    retryDelay: Number(process.env.DIFY_RETRY_DELAY ?? defaults.DIFY_RETRY_DELAY)
  },

  // 企业微信配置
  wechat: {
    corpId: process.env.WECHAT_CORP_ID ?? '',
    agentId: process.env.WECHAT_AGENT_ID ?? '',
    agentSecret: process.env.WECHAT_AGENT_SECRET ?? ''
  },

  // TODO 生成配置
  todo: {
    generationTime: process.env.TODO_GENERATION_TIME ?? defaults.TODO_GENERATION_TIME,
    timezone: process.env.TODO_TIMEZONE ?? defaults.TODO_TIMEZONE
  }
};
