import { env } from '../config/env.js';

interface DifyChatRequest {
  inputs: Record<string, any>;
  query: string;
  response_mode: 'streaming' | 'blocking';
  conversation_id?: string;
  user: string;
  files?: Array<{
    type: 'image';
    transfer_method: 'remote_url' | 'local_file';
    url?: string;
    upload_file_id?: string;
  }>;
  auto_generate_name?: boolean;
}

interface DifyChatResponse {
  event: string;
  task_id: string;
  id: string;
  message_id: string;
  conversation_id: string;
  mode: string;
  answer: string;
  metadata: {
    usage: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens: number;
    };
  };
  created_at: number;
}

interface TodoGenerationContext {
  currentDate: string;
  projects: any[];
  historicalTodos: any[];
  statistics: {
    totalProjects: number;
    activeProjects: number;
    pendingTasks: number;
    overdueTasks: number;
    upcomingMilestones: number;
  };
}

class DifyClient {
  private baseUrl: string;
  private apiKey: string;
  private maxRetries: number;
  private retryDelay: number;

  constructor() {
    this.baseUrl = env.dify.apiUrl;
    this.apiKey = env.dify.apiKey;
    this.maxRetries = env.dify.maxRetries;
    this.retryDelay = env.dify.retryDelay;
  }

  /**
   * 调用 Dify 生成每日 TODO
   */
  async generateDailyTodos(context: TodoGenerationContext): Promise<any[]> {
    const prompt = this.buildPrompt(context);

    const response = await this.chatWithRetry({
      inputs: {
        context: JSON.stringify(context, null, 2)
      },
      query: prompt,
      response_mode: 'blocking',
      conversation_id: env.dify.conversationId,
      user: env.dify.userId,
      auto_generate_name: false
    });

    return this.parseTodoResponse(response.answer);
  }

  /**
   * 带重试的聊天请求
   */
  private async chatWithRetry(request: DifyChatRequest): Promise<DifyChatResponse> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`🔄 Dify API call attempt ${attempt}/${this.maxRetries}...`);

        const response = await this.sendChatMessage(request);

        console.log(`✅ Dify API call succeeded on attempt ${attempt}`);
        return response;
      } catch (error) {
        lastError = error as Error;
        console.error(`❌ Dify API call failed on attempt ${attempt}:`, (error as Error).message);

        if (attempt < this.maxRetries) {
          console.log(`⏳ Retrying in ${this.retryDelay}ms...`);
          await this.sleep(this.retryDelay);
        }
      }
    }

    throw new Error(
      `Dify API call failed after ${this.maxRetries} attempts. Last error: ${lastError?.message}`
    );
  }

  /**
   * 发送聊天消息到 Dify
   */
  private async sendChatMessage(request: DifyChatRequest): Promise<DifyChatResponse> {
    const url = `${this.baseUrl}/chat-messages`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `HTTP ${response.status}`;

      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorJson.error || errorText;
      } catch {
        errorMessage = errorText;
      }

      throw new Error(`Dify API error: ${errorMessage}`);
    }

    const data = await response.json() as any;

    if (!data.answer) {
      throw new Error('Invalid Dify response: missing answer field');
    }

    return data as DifyChatResponse;
  }

  /**
   * 构建提示词
   */
  private buildPrompt(context: TodoGenerationContext): string {
    const { currentDate, projects, historicalTodos, statistics } = context;

    return `# 每日工作规划请求

## 当前日期
${currentDate}

## 项目概览统计
- 总项目数: ${statistics.totalProjects}
- 活跃项目: ${statistics.activeProjects}
- 待处理任务: ${statistics.pendingTasks}
- 逾期任务: ${statistics.overdueTasks}
- 即将到期的里程碑: ${statistics.upcomingMilestones}

## 所有项目详细信息
${this.formatProjects(projects)}

## 最近7天的历史TODO
${this.formatHistoricalTodos(historicalTodos)}

---

请根据以上信息，为今天（${currentDate}）生成合理的工作待办事项列表。

要求：
1. 优先考虑即将到期的任务和里程碑
2. 考虑项目的重要性和紧急程度
3. 合理安排工作量，每天3-8个TODO
4. 每个TODO要具体、可执行
5. 标注优先级（URGENT/HIGH/MEDIUM/LOW）

请严格按以下JSON格式返回（不要有其他文字）：
\`\`\`json
[
  {
    "title": "TODO标题",
    "description": "详细描述",
    "priority": "HIGH",
    "relatedProjectId": "项目ID",
    "relatedTaskId": "任务ID",
    "estimatedTime": 2,
    "reason": "为什么今天要做"
  }
]
\`\`\``;
  }

  /**
   * 格式化项目信息
   */
  private formatProjects(projects: any[]): string {
    if (projects.length === 0) {
      return '暂无活跃项目';
    }

    return projects
      .map((project, index) => {
        let info = `### ${index + 1}. ${project.name} (${project.status})
- ID: ${project.id}
- 类型: ${project.type}
- 开始: ${project.startDate || '未设置'}
- 计划结束: ${project.plannedEndDate || '未设置'}
- 预算: ${project.budgetAmount ? `¥${project.budgetAmount}` : '未设置'}`;

        if (project.contracts?.length > 0) {
          info += '\n\n**合同**:';
          project.contracts.forEach((c: any, i: number) => {
            info += `\n  ${i + 1}. ${c.contractNo} - 签订:${c.signDate || '未签'} 生效:${c.effectiveDate || '未生效'} 到期:${c.expiryDate || '无'} 金额:¥${c.totalAmount}`;
          });
        }

        if (project.milestones?.length > 0) {
          info += '\n\n**里程碑**:';
          project.milestones.forEach((m: any, i: number) => {
            info += `\n  ${i + 1}. ${m.name} (${m.status}) - 交付:${m.dueDate || '未设置'} 付款:${m.paymentDueDate || '未设置'}`;
          });
        }

        if (project.tasks?.length > 0) {
          info += '\n\n**待处理任务**:';
          project.tasks.forEach((t: any, i: number) => {
            info += `\n  ${i + 1}. ${t.name} (${t.status}, ${t.priority}) - 截止:${t.dueDate || '未设置'}`;
          });
        }

        return info;
      })
      .join('\n\n---\n\n');
  }

  /**
   * 格式化历史TODO
   */
  private formatHistoricalTodos(todos: any[]): string {
    if (todos.length === 0) {
      return '暂无历史TODO';
    }

    const grouped = todos.reduce(
      (acc, todo) => {
        if (!acc[todo.date]) {
          acc[todo.date] = [];
        }
        acc[todo.date].push(todo);
        return acc;
      },
      {} as Record<string, any[]>
    );

    return Object.entries(grouped)
      .map(([date, dateTodos]) => {
        const todosArray = dateTodos as any[];
        const completed = todosArray.filter((t: any) => t.status === 'COMPLETED').length;
        const total = todosArray.length;
        return `**${date}** (完成 ${completed}/${total})
${todosArray.map((t: any) => `  - [${t.status === 'COMPLETED' ? '✓' : ' '}] ${t.title} (${t.priority})`).join('\n')}`;
      })
      .join('\n\n');
  }

  /**
   * 解析 Dify 返回的 TODO 列表
   */
  private parseTodoResponse(answer: string): any[] {
    try {
      const jsonMatch = answer.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[1]);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }

      const parsed = JSON.parse(answer);
      if (Array.isArray(parsed)) {
        return parsed;
      }

      throw new Error('Response is not a valid TODO array');
    } catch (error) {
      console.error('Failed to parse Dify response:', error);
      console.error('Raw answer:', answer);
      throw new Error(`Failed to parse TODO list from Dify response: ${(error as Error).message}`);
    }
  }

  /**
   * 延迟函数
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const difyClient = new DifyClient();

