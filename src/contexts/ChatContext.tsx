import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Message } from '@/types/dialogsTypes';
import { chatHistoryService, type ChatSession } from '@/services/chatHistoryService';

interface ChatContextType {
  currentSession: ChatSession | null;
  messages: Message[];
  draft: string;
  setDraft: (draft: string) => void;
  createNewSession: () => void;
  loadSession: (sessionId: string) => void;
  saveCurrentSession: () => void;
  deleteSession: (sessionId: string) => void;
  sendMessage: (content: string) => void;
  isChatMode: boolean;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');

  // Load the most recent session on mount
  useEffect(() => {
    // 注释掉自动加载，每次打开都是空白状态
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
    
    // 始终以空白状态开始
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

  const loadSession = (sessionId: string) => {
    const session = chatHistoryService.getSessionById(sessionId);
    if (session) {
      setCurrentSession(session);
      setMessages(session.messages);
      setDraft('');
    }
  };

  const saveCurrentSession = () => {
    if (currentSession) {
      chatHistoryService.updateSession(currentSession.id, messages);
    }
  };

  const deleteSession = (sessionId: string) => {
    chatHistoryService.deleteSession(sessionId);
    
    // If we're deleting the current session, create a new one
    if (currentSession?.id === sessionId) {
      createNewSession();
    }
  };

  const sendMessage = (content: string) => {
    if (!content || !content.trim()) return;

    try {
      const newMessage: Message = {
        id: Date.now(),
        type: 'user',
        content: content.trim(),
        timestamp: new Date()
      };

      const updatedMessages = [...messages, newMessage];
      setMessages(updatedMessages);
      setDraft('');

      // Create session if it doesn't exist
      if (!currentSession) {
        try {
          const newSession = chatHistoryService.createSession(updatedMessages);
          setCurrentSession(newSession);
        } catch (error) {
          console.error('ChatContext: Error creating new session:', error);
        }
      } else {
        // Update existing session
        try {
          chatHistoryService.updateSession(currentSession.id, updatedMessages);
        } catch (error) {
          console.error('ChatContext: Error updating session:', error);
        }
      }

      // Simulate AI response
      setTimeout(() => {
        try {
          const aiMessage: Message = {
            id: Date.now() + 1,
            type: 'assistant',
            content: 'This is a simulated AI reply. In actual application, this will call the AI service.',
            timestamp: new Date()
          };

          const finalMessages = [...updatedMessages, aiMessage];
          setMessages(finalMessages);

          // Update session with AI response
          if (currentSession) {
            try {
              chatHistoryService.updateSession(currentSession.id, finalMessages);
            } catch (error) {
              console.error('ChatContext: Error updating session with AI response:', error);
            }
          }
        } catch (error) {
          console.error('ChatContext: Error creating AI response:', error);
        }
      }, 1000);
    } catch (error) {
      console.error('ChatContext: Error sending message:', error);
    }
  };

  const isChatMode = messages.length > 0;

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
    isChatMode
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

