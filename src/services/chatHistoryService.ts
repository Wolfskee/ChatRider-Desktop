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
  private baseUrl = 'http://127.0.0.1:8000'; // server address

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