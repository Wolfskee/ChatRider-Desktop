import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
    const recentSession = chatHistoryService.getMostRecentSession();
    if (recentSession) {
      setCurrentSession(recentSession);
      setMessages(recentSession.messages);
    }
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
    if (!content.trim()) return;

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
      const newSession = chatHistoryService.createSession(updatedMessages);
      setCurrentSession(newSession);
    } else {
      // Update existing session
      chatHistoryService.updateSession(currentSession.id, updatedMessages);
    }

    // Simulate AI response
    setTimeout(() => {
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
        chatHistoryService.updateSession(currentSession.id, finalMessages);
      }
    }, 1000);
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

