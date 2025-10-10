import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Message } from '@/types/dialogsTypes';
import { chatHistoryService, type ChatSession } from '@/services/chatHistoryService';

interface ChatContextType {
  currentSession: ChatSession | null;
  messages: Message[];
  draft: string;
  setDraft: (draft: string) => void;
  createNewSession: () => void;
  loadSession: (sessionId: string) => Promise<void>;
  saveCurrentSession: () => void;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  isChatMode: boolean;
  refreshSessions: () => void;
  clearSession: () => void;
  isLoading: boolean;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Load the most recent session on mount
  useEffect(() => {
    // Comment out auto-loading, start with blank state each time
    // try {
    //   const recentSession = chatHistoryService.getMostRecentSession();
    //   if (recentSession && Array.isArray(recentSession.messages)) {
    //     setCurrentSession(recentSession);
    //     setMessages(recentSession.messages);
    //   }
    // } catch (error) {
    //   console.error('ChatContext: Error loading recent session:', error);
    //   // Initialize with empty state on error
    //   setCurrentSession(null);
    //   setMessages([]);
    // }
    
    // Always start with blank state
    setCurrentSession(null);
    setMessages([]);
  }, []);

  // Auto-save session when messages change
  useEffect(() => {
    if (currentSession && messages.length > 0) {
      const timeoutId = setTimeout(() => {
        saveCurrentSession();
      }, 1000); // Debounce saves

      return () => clearTimeout(timeoutId);
    }
  }, [messages, currentSession]);

  const createNewSession = () => {
    const newSession = chatHistoryService.createSession();
    setCurrentSession(newSession);
    setMessages([]);
    setDraft('');
  };

  const loadSession = async (sessionId: string) => {
    try {
      // First try to get session info from local storage
      const session = chatHistoryService.getSessionById(sessionId);
      if (session) {
        setCurrentSession(session);
        
        // 然后从后端获取该会话的历史消息
        try {
          const sessionIdNum = parseInt(sessionId);
          const backendMessages = await chatHistoryService.getSessionMessages(sessionIdNum);
          
          // 转换后端消息为前端格式
          const frontendMessages = backendMessages.map(msg => 
            chatHistoryService.convertBackendMessageToFrontend(msg)
          );
          
          setMessages(frontendMessages);
          
          // 更新本地存储的会话消息
          chatHistoryService.updateSession(sessionId, frontendMessages);
          
          console.log('Loaded session messages from backend:', frontendMessages);
        } catch (error) {
          console.error('Error loading session messages from backend:', error);
          // 如果后端加载失败，使用本地存储的消息
          setMessages(session.messages);
        }
        
        setDraft('');
      }
    } catch (error) {
      console.error('Error loading session:', error);
    }
  };

  const saveCurrentSession = () => {
    if (currentSession) {
      chatHistoryService.updateSession(currentSession.id, messages);
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      // 首先尝试删除后端会话
      const sessionIdNum = parseInt(sessionId);
      await chatHistoryService.deleteBackendSession(sessionIdNum);
      
      // 然后删除本地存储的会话
      chatHistoryService.deleteSession(sessionId);
      
      // 如果删除的是当前会话，创建新会话
      if (currentSession?.id === sessionId) {
        createNewSession();
      }
      
      // 刷新侧边栏的会话列表
      refreshSessions();
      
      console.log('Session deleted successfully:', sessionId);
    } catch (error) {
      console.error('Error deleting session:', error);
      // 即使后端删除失败，也删除本地存储的会话
      chatHistoryService.deleteSession(sessionId);
      
      if (currentSession?.id === sessionId) {
        createNewSession();
      }
      
      refreshSessions();
    }
  };

  const sendMessage = async (content: string) => {
    if (!content || !content.trim()) return;

    setIsLoading(true); // 开始加载

    try {
      // 判断是否为新建会话
      const isNewSession = !currentSession || messages.length === 0;
      
      // 如果是历史会话，立即显示用户消息
      if (!isNewSession) {
        const userMessage: Message = {
          id: Date.now(),
          type: 'user',
          content: content.trim(),
          timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
      }
      
      // 清空输入框
      setDraft('');

      // 首先测试后端连接
      const isBackendAvailable = await chatHistoryService.testConnection();
      if (!isBackendAvailable) {
        console.error('Backend is not available');
        const errorMessage: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: 'Backend server is not available. Please check if the server is running on http://127.0.0.1:8000',
          timestamp: new Date()
        };
        
        // 根据会话类型决定显示内容
        if (isNewSession) {
          // 新建会话：只显示错误消息
          setMessages([errorMessage]);
        } else {
          // 历史会话：显示用户消息+错误消息
          setMessages(prev => [...prev, errorMessage]);
        }
        setIsLoading(false); // 结束加载
        return;
      }

      let sessionId: number;

      // 如果没有当前会话，先创建新会话
      if (!currentSession) {
        try {
          const backendSession = await chatHistoryService.createBackendSession();
          sessionId = backendSession.id;
          
          // 创建前端会话对象
          const frontendSession = chatHistoryService.convertBackendSessionToFrontend(backendSession);
          setCurrentSession(frontendSession);
          
          // 保存到本地存储，使用后端会话的信息
          chatHistoryService.saveSessionToLocal(frontendSession);
          
          // 刷新侧边栏的会话列表
          refreshSessions();
        } catch (error) {
          console.error('ChatContext: Error creating new backend session:', error);
          const errorMessage: Message = {
            id: Date.now() + 1,
            type: 'assistant',
            content: 'Failed to create new session. Please try again.',
            timestamp: new Date()
          };
          
          // 新建会话失败：只显示错误消息
          setMessages([errorMessage]);
          setIsLoading(false); // 结束加载
          return;
        }
      } else {
        // 使用现有会话的 ID
        sessionId = parseInt(currentSession.id);
      }

      // 发送消息到后端
      try {
        const backendMessages = await chatHistoryService.sendMessageToSession(sessionId, content.trim());
        
        // 转换后端消息为前端格式
        const frontendMessages = backendMessages.map(msg => 
          chatHistoryService.convertBackendMessageToFrontend(msg)
        );

        // 根据会话类型决定显示内容
        let finalMessages: Message[];
        if (isNewSession) {
          // 新建会话：只显示AI回复
          finalMessages = frontendMessages;
        } else {
          // 历史会话：显示用户消息+AI回复
          finalMessages = [...messages, ...frontendMessages];
        }
        
        setMessages(finalMessages);

        // 更新本地会话
        if (currentSession) {
          chatHistoryService.updateSession(currentSession.id, finalMessages);
        }
        
        setIsLoading(false); // 结束加载
      } catch (error) {
        console.error('ChatContext: Error sending message to backend:', error);
        
        // 如果后端调用失败，显示错误消息
        const errorMessage: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: 'Sorry, there was an error connecting to the server. Please try again.',
          timestamp: new Date()
        };

        // 根据会话类型决定显示内容
        let finalMessages: Message[];
        if (isNewSession) {
          // 新建会话：只显示错误消息
          finalMessages = [errorMessage];
        } else {
          // 历史会话：显示用户消息+错误消息
          finalMessages = [...messages, errorMessage];
        }
        
        setMessages(finalMessages);

        if (currentSession) {
          chatHistoryService.updateSession(currentSession.id, finalMessages);
        }
        
        setIsLoading(false); // 结束加载
      }
    } catch (error) {
      console.error('ChatContext: Error sending message:', error);
      setIsLoading(false); // 结束加载
    }
  };

  const isChatMode = messages.length > 0;

  // 刷新会话列表的函数
  const refreshSessions = () => {
    console.log('Refreshing sessions...');
    // 触发自定义事件来通知 ChatHistoryMenu 刷新
    window.dispatchEvent(new CustomEvent('refreshSessions'));
    console.log('refreshSessions event dispatched');
  };

  // 清空会话状态的函数
  const clearSession = () => {
    setCurrentSession(null);
    setMessages([]);
    setDraft('');
  };

  const value: ChatContextType = {
    currentSession,
    messages,
    draft,
    setDraft,
    createNewSession,
    loadSession,
    saveCurrentSession,
    deleteSession,
    sendMessage,
    isChatMode,
    refreshSessions,
    clearSession,
    isLoading
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}

