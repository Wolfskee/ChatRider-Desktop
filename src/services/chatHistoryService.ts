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

// 后端会话格式
export interface BackendSession {
  name: string;
  id: number;
  created_at: string;
  updated_at: string;
}

// 后端消息格式
export interface BackendMessage {
  content: string;
  type: 'human' | 'ai';
}

export interface ChatHistoryResponse {
  success: boolean;
  data: ChatHistoryItem[];
  error?: string;
}

class ChatHistoryService {
  private baseUrl = 'http://127.0.0.1:8000'; // server address

  // 测试后端连接
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      console.log('Backend connection test:', response.status);
      return response.ok;
    } catch (error) {
      console.error('Backend connection failed:', error);
      return false;
    }
  }

  /**
   * get chat history list
   */
  async getChatHistory(): Promise<ChatHistoryResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 404) {
        // 404 means API does not exist, return empty data instead of error
        console.log('Chat history API does not exist, return empty data');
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
      console.error('Get chat history failed:', error);
      // network error or other error, return empty data instead of failure status
      return {
        success: true,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * get specific chat history detail
   */
  async getChatHistoryDetail(conversationId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session/${conversationId}`, {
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
      console.error('Get chat history detail failed:', error);
      throw error;
    }
  }

  /**
   * delete chat history
   */
  async deleteChatHistory(conversationId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session/${conversationId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Delete chat history failed:', error);
      return false;
    }
  }

  /**
   * get mock data (for development test)
   */
  getMockChatHistory(): ChatHistoryItem[] {
    return [
      {
        id: '1',
        title: 'Yesterday\'s conversation',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        messageCount: 15,
        lastMessage: 'OK, I understand. Thank you for your help!',
      },
      {
        id: '2',
          title: 'Last week\'s discussion',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        messageCount: 8,
        lastMessage: 'This problem needs further research.',
      },
      {
        id: '3',
        title: 'Project planning meeting',
        timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        messageCount: 23,
        lastMessage: 'We will discuss the specific implementation plan next week.',
      },
      {
        id: '4',
        title: 'Technical problem discussion',
        timestamp: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
        messageCount: 12,
        lastMessage: 'This solution looks good.',
      },
    ];
  }

  // ChatSession related methods (for ChatHistoryMenu component)
  getAllSessions(): ChatSession[] {
    // get session data from localStorage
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

  // 保存后端会话到本地存储
  saveSessionToLocal(session: ChatSession): void {
    const sessions = this.getAllSessions();
    // 检查是否已存在相同ID的会话
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    if (existingIndex !== -1) {
      // 更新现有会话
      sessions[existingIndex] = session;
    } else {
      // 添加新会话到开头
      sessions.unshift(session);
    }
    localStorage.setItem('chatSessions', JSON.stringify(sessions));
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

  // 删除所有本地会话
  deleteAllLocalSessions(): void {
    localStorage.removeItem('chatSessions');
  }

  // 创建新会话 - 调用后端 API
  async createBackendSession(): Promise<BackendSession> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: null
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Create backend session failed:', error);
      throw error;
    }
  }

  // 发送消息到指定会话
  async sendMessageToSession(sessionId: number, message: string): Promise<BackendMessage[]> {
    const url = `${this.baseUrl}/api/chat/session/${sessionId}/messages`;
    console.log('Sending message to:', url);
    console.log('Session ID:', sessionId);
    console.log('Message:', message);
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: message 
        }),
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('Response data:', data);
      // 后端返回的是数组格式，直接返回
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Send message to session failed:', error);
      console.error('Error details:', {
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        url,
        sessionId,
        userMessage: message
      });
      throw error;
    }
  }

  // 获取所有会话列表
  async getBackendSessions(): Promise<BackendSession[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Get backend sessions failed:', error);
      return [];
    }
  }

  // 将后端消息格式转换为前端格式
  convertBackendMessageToFrontend(backendMessage: BackendMessage): any {
    return {
      id: Date.now() + Math.random(), // 生成唯一ID
      type: backendMessage.type === 'human' ? 'user' : 'assistant',
      content: backendMessage.content,
      timestamp: new Date()
    };
  }

  // 获取会话的历史消息
  async getSessionMessages(sessionId: number): Promise<BackendMessage[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session/${sessionId}/messages`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Session messages:', data);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Get session messages failed:', error);
      throw error;
    }
  }

  // 删除后端会话
  async deleteBackendSession(sessionId: number): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/session/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log('Backend session deleted successfully:', sessionId);
      return true;
    } catch (error) {
      console.error('Delete backend session failed:', error);
      throw error;
    }
  }

  // 将后端会话格式转换为前端格式
  convertBackendSessionToFrontend(backendSession: BackendSession): ChatSession {
    // 格式化 created_at 为更友好的显示格式
    const formatSessionTitle = (createdAt: string) => {
      const date = new Date(createdAt);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    };

    return {
      id: backendSession.id.toString(),
      title: backendSession.name || formatSessionTitle(backendSession.created_at), // 如果name为空，使用格式化的created_at
      messages: [],
      createdAt: new Date(backendSession.created_at),
      updatedAt: new Date(backendSession.updated_at)
    };
  }
}

export const chatHistoryService = new ChatHistoryService();