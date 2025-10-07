// Types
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
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface BackendSession {
  name: string;
  id: number;
  created_at: string;
  updated_at: string;
}

export interface BackendMessage {
  content: string;
  type: 'human' | 'ai';
}

export interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Constants
const STORAGE_KEY = 'chatSessions';
const BASE_URL = 'http://127.0.0.1:8000';

class ChatHistoryService {
  private baseUrl = BASE_URL;

  // ============= HTTP Utilities =============
  
  private async fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Check if response has content before parsing JSON
    const contentType = response.headers.get('content-type');
    const contentLength = response.headers.get('content-length');
    
    // If no content or content-length is 0, return empty object
    if (contentLength === '0' || !contentType?.includes('application/json')) {
      return {} as T;
    }

    // Check if response body is empty
    const text = await response.text();
    if (!text || text.trim() === '') {
      return {} as T;
    }

    return JSON.parse(text);
  }

  private async fetchWithoutResponse(url: string, options?: RequestInit): Promise<void> {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await fetch(`${this.baseUrl}/api/chat/session`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return true;
    } catch {
      return false;
    }
  }

  // ============= Local Storage Utilities =============

  private getFromStorage<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private saveToStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Failed to save to localStorage:`, error);
    }
  }

  // ============= Session Management (Local) =============

  getAllSessions(): ChatSession[] {
    return this.getFromStorage<ChatSession[]>(STORAGE_KEY, []);
  }

  getMostRecentSession(): ChatSession | null {
    const sessions = this.getAllSessions();
    return sessions[0] ?? null;
  }

  getSessionById(id: string): ChatSession | null {
    return this.getAllSessions().find(session => session.id === id) ?? null;
  }

  createSession(messages: Message[] = []): ChatSession {
    const now = new Date();
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: this.formatSessionTitle(now.toISOString()),
      messages,
      createdAt: now,
      updatedAt: now,
    };
    
    const sessions = this.getAllSessions();
    sessions.unshift(newSession);
    this.saveToStorage(STORAGE_KEY, sessions);
    
    return newSession;
  }

  saveSessionToLocal(session: ChatSession): void {
    const sessions = this.getAllSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    
    if (existingIndex !== -1) {
      sessions[existingIndex] = session;
    } else {
      sessions.unshift(session);
    }
    
    this.saveToStorage(STORAGE_KEY, sessions);
  }

  updateSession(id: string, messages: Message[]): void {
    const sessions = this.getAllSessions();
    const session = sessions.find(s => s.id === id);
    
    if (session) {
      session.messages = messages;
      session.updatedAt = new Date();
      this.saveToStorage(STORAGE_KEY, sessions);
    }
  }

  deleteSession(id: string): void {
    const sessions = this.getAllSessions().filter(s => s.id !== id);
    this.saveToStorage(STORAGE_KEY, sessions);
  }

  deleteAllLocalSessions(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  // ============= Backend API Methods =============

  async getBackendSessions(): Promise<BackendSession[]> {
    try {
      return await this.fetchJSON<BackendSession[]>(`${this.baseUrl}/api/chat/session`);
    } catch (error) {
      console.error('Failed to fetch backend sessions:', error);
      return [];
    }
  }

  async createBackendSession(name?: string): Promise<BackendSession> {
    return this.fetchJSON<BackendSession>(`${this.baseUrl}/api/chat/session`, {
      method: 'POST',
      body: JSON.stringify({ name: name ?? null }),
    });
  }

  async getSessionMessages(sessionId: number): Promise<BackendMessage[]> {
    try {
      return await this.fetchJSON<BackendMessage[]>(
        `${this.baseUrl}/api/chat/session/${sessionId}/messages`
      );
    } catch (error) {
      console.error(`Failed to fetch messages for session ${sessionId}:`, error);
      throw error;
    }
  }

  async sendMessageToSession(sessionId: number, message: string): Promise<BackendMessage[]> {
    const url = `${this.baseUrl}/api/chat/session/${sessionId}/messages`;
    
    try {
      const data = await this.fetchJSON<BackendMessage[] | BackendMessage>(url, {
        method: 'POST',
        body: JSON.stringify({ content: message }),
      });
      
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Failed to send message:', {
        sessionId,
        message,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  async deleteBackendSession(sessionId: number): Promise<void> {
    await this.fetchWithoutResponse(`${this.baseUrl}/api/chat/session/${sessionId}`, {
      method: 'DELETE',
    });
  }

  // ============= Legacy Methods (for backward compatibility) =============

  async getChatHistory(): Promise<{ success: boolean; data: ChatHistoryItem[]; error?: string }> {
    try {
      const sessions = await this.getBackendSessions();
      return {
        success: true,
        data: sessions.map(this.convertBackendSessionToHistoryItem),
      };
    } catch (error) {
      return {
        success: true,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getChatHistoryDetail(conversationId: string): Promise<unknown> {
    return this.fetchJSON(`${this.baseUrl}/api/chat/session/${conversationId}`);
  }

  async deleteChatHistory(conversationId: string): Promise<boolean> {
    try {
      await this.deleteBackendSession(parseInt(conversationId));
      return true;
    } catch {
      return false;
    }
  }

  // ============= Conversion Utilities =============

  convertBackendMessageToFrontend(backendMessage: BackendMessage): Message {
    return {
      id: Date.now() + Math.random(),
      type: backendMessage.type === 'human' ? 'user' : 'assistant',
      content: backendMessage.content,
      timestamp: new Date(),
    };
  }

  convertBackendSessionToFrontend(backendSession: BackendSession): ChatSession {
    return {
      id: backendSession.id.toString(),
      title: backendSession.name || this.formatSessionTitle(backendSession.created_at),
      messages: [],
      createdAt: new Date(backendSession.created_at),
      updatedAt: new Date(backendSession.updated_at),
    };
  }

  private convertBackendSessionToHistoryItem(session: BackendSession): ChatHistoryItem {
    return {
      id: session.id.toString(),
      title: session.name || new Date(session.created_at).toLocaleDateString(),
      timestamp: new Date(session.created_at),
      messageCount: 0,
      lastMessage: '',
    };
  }

  private formatSessionTitle(createdAt: string): string {
    const date = new Date(createdAt);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  // ============= Mock Data (for testing) =============

  getMockChatHistory(): ChatHistoryItem[] {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    return [
      {
        id: '1',
        title: "Yesterday's conversation",
        timestamp: new Date(now - day),
        messageCount: 15,
        lastMessage: 'OK, I understand. Thank you for your help!',
      },
      {
        id: '2',
        title: "Last week's discussion",
        timestamp: new Date(now - 7 * day),
        messageCount: 8,
        lastMessage: 'This problem needs further research.',
      },
      {
        id: '3',
        title: 'Project planning meeting',
        timestamp: new Date(now - 14 * day),
        messageCount: 23,
        lastMessage: 'We will discuss the specific implementation plan next week.',
      },
      {
        id: '4',
        title: 'Technical problem discussion',
        timestamp: new Date(now - 21 * day),
        messageCount: 12,
        lastMessage: 'This solution looks good.',
      },
    ];
  }
}

export const chatHistoryService = new ChatHistoryService();