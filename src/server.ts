import { buildApp } from './app.js';
import { env } from './config/env.js';
import { startScheduler } from './infra/scheduler.js';

async function start() {
  const app = await buildApp();

  try {
    await app.listen({ port: env.port, host: '0.0.0.0' });
    app.log.info(`Server running on port ${env.port}`);

    // 启动定时任务调度器
    startScheduler();
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

void start();
