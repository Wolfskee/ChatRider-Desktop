// 聊天历史记录服务
export interface ChatHistoryItem {
  id: string;
  title: string;
  timestamp: Date;
  messageCount: number;
  lastMessage: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: any[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatHistoryResponse {
  success: boolean;
  data: ChatHistoryItem[];
  error?: string;
}

class ChatHistoryService {
  private baseUrl = 'http://127.0.0.1:8000'; // 服务器地址

  /**
   * 获取聊天历史记录列表
   */
  async getChatHistory(): Promise<ChatHistoryResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/history`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 404) {
        // 404表示API不存在，返回空数据而不是错误
        console.log('聊天历史API不存在，返回空数据');
        return {
          success: true,
          data: [],
        };
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        })),
      };
    } catch (error) {
      console.error('获取聊天历史记录失败:', error);
      // 网络错误或其他错误时，返回空数据而不是失败状态
      return {
        success: true,
        data: [],
        error: error instanceof Error ? error.message : '未知错误',
      };
    }
  }

  /**
   * 获取特定聊天记录的详细信息
   */
  async getChatHistoryDetail(historyId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/history/${historyId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('获取聊天记录详情失败:', error);
      throw error;
    }
  }

  /**
   * 删除聊天历史记录
   */
  async deleteChatHistory(historyId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/history/${historyId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      console.error('删除聊天历史记录失败:', error);
      return false;
    }
  }

  /**
   * 获取模拟数据（用于开发测试）
   */
  getMockChatHistory(): ChatHistoryItem[] {
    return [
      {
        id: '1',
        title: '昨天的对话',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        messageCount: 15,
        lastMessage: '好的，我明白了。谢谢你的帮助！',
      },
      {
        id: '2',
        title: '上周的讨论',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        messageCount: 8,
        lastMessage: '这个问题需要进一步研究。',
      },
      {
        id: '3',
        title: '项目规划会议',
        timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        messageCount: 23,
        lastMessage: '我们下周再讨论具体的实施方案。',
      },
      {
        id: '4',
        title: '技术问题讨论',
        timestamp: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
        messageCount: 12,
        lastMessage: '这个解决方案看起来不错。',
      },
    ];
  }

  // ChatSession 相关方法（用于ChatHistoryMenu组件）
  getAllSessions(): ChatSession[] {
    // 从localStorage获取会话数据
    try {
      const sessions = localStorage.getItem('chatSessions');
      return sessions ? JSON.parse(sessions) : [];
    } catch {
      return [];
    }
  }

  getMostRecentSession(): ChatSession | null {
    const sessions = this.getAllSessions();
    return sessions.length > 0 ? sessions[0] : null;
  }

  getSessionById(id: string): ChatSession | null {
    const sessions = this.getAllSessions();
    return sessions.find(session => session.id === id) || null;
  }

  createSession(messages: any[] = []): ChatSession {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: `Chat ${new Date().toLocaleDateString()}`,
      messages,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const sessions = this.getAllSessions();
    sessions.unshift(newSession);
    localStorage.setItem('chatSessions', JSON.stringify(sessions));
    
    return newSession;
  }

  updateSession(id: string, messages: any[]): void {
    const sessions = this.getAllSessions();
    const sessionIndex = sessions.findIndex(session => session.id === id);
    
    if (sessionIndex !== -1) {
      sessions[sessionIndex].messages = messages;
      sessions[sessionIndex].updatedAt = new Date();
      localStorage.setItem('chatSessions', JSON.stringify(sessions));
    }
  }

  deleteSession(id: string): void {
    const sessions = this.getAllSessions();
    const filteredSessions = sessions.filter(session => session.id !== id);
    localStorage.setItem('chatSessions', JSON.stringify(filteredSessions));
  }
}

export const chatHistoryService = new ChatHistoryService();