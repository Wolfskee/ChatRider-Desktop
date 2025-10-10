export interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// 后端返回的消息格式
export interface BackendMessage {
  content: string;
  type: 'human' | 'ai';
}

// 后端返回的会话格式
export interface BackendSession {
  name: string;
  id: number;
  created_at: string;
  updated_at: string;
}

// 后端返回的消息交换格式
export interface BackendMessageExchange {
  'Message exchange': BackendMessage[];
}

export interface CardData {
  id: string;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  items: string[];
  iconColor: string;
  bgColor: string;
}

