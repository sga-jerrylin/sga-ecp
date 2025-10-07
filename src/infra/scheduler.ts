import cron from 'node-cron';
import { prisma } from './prisma.js';
import { generateDailyTodos, sendDailyTodoNotification } from '../modules/todo/todo.service.js';
import { env } from '../config/env.js';

export function startScheduler() {
  // 解析时间配置 (格式: "HH:MM" 或 cron 表达式)
  let cronExpression: string;

  if (env.todo.generationTime.includes(':')) {
    // 格式: "08:00" -> cron: "0 8 * * *"
    const [hour, minute] = env.todo.generationTime.split(':');
    cronExpression = `${minute} ${hour} * * *`;
  } else {
    // 已经是 cron 表达式
    cronExpression = env.todo.generationTime;
  }

  console.log(`📅 TODO Scheduler started`);
  console.log(`⏰ Schedule: ${cronExpression} (${env.todo.timezone})`);
  console.log(`🤖 Dify API: ${env.dify.apiUrl}`);
  console.log(`💬 Conversation ID: ${env.dify.conversationId}`);
  console.log(`🔄 Max retries: ${env.dify.maxRetries}`);

  // 每天早上生成 TODO
  cron.schedule(
    cronExpression,
    async () => {
      console.log('\n🔄 Running daily TODO generation...');

      try {
        const agents = await prisma.agentProfile.findMany({
          where: { status: 'ACTIVE' }
        });

        const today = new Date();

        for (const agent of agents) {
          try {
            console.log(`\n👤 Processing: ${agent.nameCn} (${agent.id})`);

            // 直接调用 Dify，内部会自动重试
            const todos = await generateDailyTodos(agent.id, today);
            console.log(`✅ Generated ${todos.length} todos for ${agent.nameCn}`);

            // 发送通知
            if (todos.length > 0) {
              const result = await sendDailyTodoNotification(agent.id, today);
              if (result.sent) {
                console.log(`📨 Notification sent to ${agent.nameCn}`);
              }
            }
          } catch (error) {
            console.error(`❌ Failed for ${agent.nameCn}:`, (error as Error).message);
            // 继续处理下一个 agent
          }
        }

        console.log('\n✅ Daily TODO generation completed');
      } catch (error) {
        console.error('❌ Scheduler error:', error);
      }
    },
    {
      timezone: env.todo.timezone
    }
  );

  console.log(`✅ Scheduler initialized successfully`);
}

