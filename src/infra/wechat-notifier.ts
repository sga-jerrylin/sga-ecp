import { env } from '../config/env.js';

interface WeChatMessage {
  touser?: string;
  toparty?: string;
  totag?: string;
  msgtype: 'text' | 'markdown' | 'textcard';
  agentid: string;
  text?: {
    content: string;
  };
  markdown?: {
    content: string;
  };
  textcard?: {
    title: string;
    description: string;
    url?: string;
    btntxt?: string;
  };
}

class WeChatNotifier {
  private accessToken: string = '';
  private tokenExpiry: number = 0;

  /**
   * 获取 Access Token
   */
  async getAccessToken(): Promise<string> {
    const now = Date.now();

    if (this.accessToken && now < this.tokenExpiry) {
      return this.accessToken;
    }

    const url = `https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${env.wechat.corpId}&corpsecret=${env.wechat.agentSecret}`;

    const response = await fetch(url);
    const data = await response.json() as any;

    if (data.errcode !== 0) {
      throw new Error(`Failed to get WeChat access token: ${data.errmsg}`);
    }

    this.accessToken = data.access_token || '';
    this.tokenExpiry = now + (data.expires_in - 300) * 1000;

    return this.accessToken;
  }

  /**
   * 发送消息
   */
  async sendMessage(message: WeChatMessage): Promise<void> {
    const token = await this.getAccessToken();
    const url = `https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${token}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ...message,
        agentid: env.wechat.agentId
      })
    });

    const data = await response.json() as any;

    if (data.errcode !== 0) {
      throw new Error(`Failed to send WeChat message: ${data.errmsg}`);
    }
  }

  /**
   * 发送每日 TODO 通知
   */
  async sendDailyTodoNotification(userId: string, todos: any[]): Promise<void> {
    const todoList = todos
      .map((todo, index) => {
        const priorityMap: Record<string, string> = {
          URGENT: '🔴',
          HIGH: '🟠',
          MEDIUM: '🟡',
          LOW: '🟢'
        };
        const priorityEmoji = priorityMap[todo.priority as string] || '⚪';

        return `${index + 1}. ${priorityEmoji} ${todo.title}`;
      })
      .join('\n');

    const content = `📅 **今日待办事项** (${new Date().toLocaleDateString('zh-CN')})\n\n${todoList}\n\n共 ${todos.length} 项任务，加油！💪`;

    await this.sendMessage({
      touser: userId,
      msgtype: 'markdown',
      agentid: env.wechat.agentId,
      markdown: {
        content
      }
    });
  }
}

export const wechatNotifier = new WeChatNotifier();

