export interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface CardData {
  id: string;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  items: string[];
  iconColor: string;
  bgColor: string;
}

